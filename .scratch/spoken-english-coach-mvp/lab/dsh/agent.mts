// Exactly one DSH AgentLoop turn. No SDK preset, CLI, auth, log upload or HTTP client.
import { createInterface } from 'node:readline'
import { readFileSync, writeFileSync } from 'node:fs'
import { createConnection } from 'node:net'
import type { SessionId } from '@deepseek-ai/dsh-session'
import { brandString } from '@deepseek-ai/dsh-brand'
import { Context } from '@deepseek-ai/cordis'
import AgentRegistry from '@deepseek-ai/dsh-agent'
import AgentLoop from '@deepseek-ai/dsh-agent-loop'
import LlmRuntime, { createUserMessage, createAssistantMessage, createSystemMessage, LlmAdapter,
  isAgentLoopRequest, type GenerateOptions, type StreamChunk } from '@deepseek-ai/dsh-llm'
import SessionProjection from '@deepseek-ai/dsh-session-projection'
import SessionStore from '@deepseek-ai/dsh-session-store'
import SessionData from '@deepseek-ai/dsh-session-data-persisted'
import SystemPrompt from '@deepseek-ai/dsh-system-prompt'
import ToolRuntime from '@deepseek-ai/dsh-tools'
import * as NativeToolRegistry from '@deepseek-ai/dsh-tool-registry-native'

const lines = createInterface({ input: process.stdin, crlfDelay: Infinity })
const source = lines[Symbol.asyncIterator]()
async function read() {
  const {done,value} = await source.next()
  if (done) throw Error('closed')
  return JSON.parse(value)
}
const send = (data:object) => process.stdout.write(JSON.stringify(data) + '\n')
function check(ok:unknown):asserts ok { if (!ok) throw Error('rejected') }
const provider = 'coach-gate'
const model = 'deepseek-flash'
let calls = 0
const plugins:string[] = []

// Cordis also creates anonymous service listeners and one scope for this turn.
// In this release FiberState.PENDING = 0, FiberState.ACTIVE = 2.
function verifyRegistry() {
  const named:string[] = [], listeners:string[] = []
  for (const runtime of ctx.registry.values()) {
    for (const fiber of runtime.fibers) {
      if (runtime.name) {
        check(fiber.state === 2)
        named.push(runtime.name)
      } else listeners.push(Object.keys(fiber.inject).join(',') + ':' + fiber.state)
    }
  }
  check(named.join() === [...plugins,'scope'].join())
  check(listeners.join() === 'typert:0,sessionData:2,typert:0')
  check(ctx.tools.getAll().length === 0)
  check(!ctx.get('sessionPersistence') && !ctx.get('sessionProjectionCache'))
  return {scope:true,sessionData:true,typertPending:2,persistence:false}
}

// These probes use only this experiment's paths and a loopback port. Fail closed before receiving text.
async function probe() {
  function denied(action:()=>unknown) {
    try { action() } catch (error) { if (error instanceof Error && 'code' in error && error.code === 'EPERM') return error.code }
    throw Error('unconfined')
  }
  const read = denied(() => readFileSync(new URL('package-lock.json', import.meta.url)))
  const write = denied(() => writeFileSync('blocked', 'probe', { flag:'wx' }))
  const connect = await new Promise<string>((resolve,reject) => {
    const socket = createConnection(1,'127.0.0.1')
    socket.once('error', err => 'code' in err && err.code === 'EPERM' ? resolve(err.code) : reject(err))
    socket.once('connect', () => { socket.destroy(); reject(Error('unconfined')) })
  })
  return {read,write,connect}
}

// The adapter gets ONLY the loop's frozen request. The Python gate separately compares
// the resulting wire body with the original application request before allowing an exchange.
class Gate extends LlmAdapter {
  async *stream(o:GenerateOptions):AsyncIterable<StreamChunk> {
    verifyRegistry()
    check(++calls === 1 && isAgentLoopRequest(o) && Object.isFrozen(o))
    check(o.model === model && o.provider === provider && !o.stop && !o.reasoningEffort && !o.system && !o.purpose)
    check(!o.tools?.length && !o.toolHistory?.tools.length && !o.toolHistory?.updates.length)
    const messages = o.messages.map(m => {
      check(m.content.length === 1 && m.content[0].type === 'text')
      return {role:m.role,content:m.content[0].text}
    })
    const request = {model:o.model, messages, stream:true, stream_options:{include_usage:true},
      thinking:{type:'disabled'}, max_tokens:o.maxTokens, temperature:o.temperature}
    send({request, loop:true, tools:0})
    let text = '', usage
    yield {type:'block-start',index:0,blockType:'text'}
    while (true) {
      send({next:true})
      const part = await read()
      if (part.end) break
      const {choices,usage:count} = part.chunk
      check(Array.isArray(choices) && choices.length <= 1)
      const choice = choices[0]
      const d = choice?.delta
      check(!d?.tool_calls && !d?.function_call && !d?.reasoning_content)
      check(!choice?.finish_reason || choice.finish_reason === 'stop')
      if (count) usage = {inputTokens:count.prompt_tokens,outputTokens:count.completion_tokens}
      if (d?.content) {
        check(typeof d.content === 'string')
        text += d.content
        yield {type:'text-delta',index:0,text:d.content}
      }
    }
    yield {type:'block-end',index:0,block:{type:'text',text}}
    if (usage) yield {type:'usage',usage}
    yield {type:'finish',reason:{kind:'stop'}}
  }
}

const ctx = new Context()
const text = (t:string) => [{type:'text' as const,text:t}]
const user = (t:string) => createUserMessage({content:text(t),source:{kind:'user'}})
async function turn() {
  const probes = await probe()
  for (const plugin of [LlmRuntime,SessionStore,SessionData,SessionProjection,SystemPrompt,
    ToolRuntime,NativeToolRegistry,AgentRegistry,AgentLoop]) {
    const config = plugin === SystemPrompt ? {includeHarnessIdentity:false,includeRuntimeContext:false} : {}
    plugins.push((await ctx.plugin(plugin,config)).name)
  }
  check(!ctx.get('sessionPersistence') && !ctx.get('sessionProjectionCache'))
  ctx.llm.registerAdapter([provider],new Gate())
  send({plugins,probes,node:process.version,providers:ctx.llm.listProviders().map(p=>p.id)})
  const {messages,max_tokens,temperature} = await read()
  const prompt = messages[0].content
  check(messages[0].role === 'system' && messages.at(-1).role === 'user')
  ctx.systemPrompt.section({name:'task',text:prompt,order:0,interpolate:false})
  ctx.on('agent/request', async (_,next) => ({...await next(),temperature}))
  let error = false, committed = false, frames = 0
  ctx.on('agent/error', () => { error = true })
  ctx.on('agent/assistant-stream',({frame}) => {
    if (frame.type === 'chunk' && frame.chunk.type === 'text-delta') {
      send({delta:frame.chunk.text})
      frames++
    }
    if (frame.type === 'end') committed = frame.outcome.kind === 'committed'
  })
  const agent = await ctx.agentLoop.create(brandString<SessionId>('one'),{provider,model,maxTokens:max_tokens})
  const append = {surfaceOp:'append' as const}
  // Declare the already active section before history. Otherwise the loop emits it
  // between the previous assistant turn and the newest user prompt.
  const system = {...createSystemMessage(prompt),source:{kind:'system-prompt',
    sections:[{name:'task',order:0,state:'active',contentIndex:0}]}} as const
  agent.session.append('system/message',{turn:1,step:1,message:system},append)
  for (const m of messages.slice(1,-1)) {
    if (m.role === 'user') agent.session.append('user/message',user(m.content),append)
    else {
      check(m.role === 'assistant')
      const message = createAssistantMessage({content:text(m.content),source:{provider,model}})
      agent.session.append('assistant/message',{turn:1,step:1,message,stream:[]},append)
    }
  }
  agent.followup(user(messages.at(-1).content))
  await agent.whenIdle()
  check(!error && calls === 1 && committed && frames > 0)
  return {calls,frames,events:agent.session.snapshotEvents().length,registry:verifyRegistry()}
}
try {
  const result = await turn()
  await ctx.fiber.dispose()
  send({done:result})
} catch {
  send({failed:true})
  process.exitCode = 1
} finally {
  lines.close()
  process.stdin.pause()
}
