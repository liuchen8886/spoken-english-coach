// Step 4.2. Only hand-written test events. Nothing here accepts user inputs.
import assert from 'node:assert/strict'
import {chromeTest} from './offline.mts'
import {testFrames} from './frames.mts'

const questions = {
  normal: 'What did you change in the import service?',
  negation: "Why didn't the retry fix the issue?",
  technical: 'How did you validate the UTF-8 payload in PostgreSQL?',
  prompted: 'While migrating the records, did you run into a problem with the schema?',
}
const answer = 'We ran into a problem with duplicate IDs.'
const step = 40
// Hand-marked word ends, ms relative to the first interviewer marker. No ASR or TTS.
const ends = [280, 760, 880, 1360, 1560, 1760, 2000, 2240, 2360, 2800, 3000, 3120, 3680]
const words = questions.prompted.split(' ')
assert.equal(ends.length, words.length)
const start = words.indexOf('run')
const end = words.indexOf('problem')
const duration = ends.at(-1)!
const trials = [
  {id: 'before', stop: 1760, dropLast: false, expected: [1, 1, 1], last: 'you'},
  {id: 'after', stop: 2800, dropLast: false, expected: [1, 0, 0], last: 'problem'},
  {id: 'inside', stop: 2160, dropLast: true, expected: [1, null, 0], last: 'run'},
]
// Align the fixed 5–8 s answer in D. Shift the question start to move the cut.
const userSpan = [5000, 8000]
const plans = trials.map(({stop}) => ({duration, stop, resume: stop + userSpan[1] - userSpan[0], next: 560}))
const chrome = process.argv.includes('--chrome') ? chromeTest(plans) : null

// One queue per caller, with a turn identity checked at all three handoffs.
type Turn = {owner: string, n: number, cancel: AbortController}
class Queue {
  owner: string
  current?: Turn
  n = 0
  bufferedMs = 0
  renderedMs = 0
  confirmedMs = 0
  synthesisRequests = 0
  constructor(owner: string) { this.owner = owner }
  open(): Turn {
    assert(!this.current)
    this.bufferedMs = this.renderedMs = this.confirmedMs = 0
    return this.current = {owner: this.owner, n: ++this.n, cancel: new AbortController()}
  }
  accepts(token: Turn) {
    return token.owner === this.owner && token.n === this.current?.n
  }
  sentence(token: Turn, checked: boolean) {
    if (!checked || !this.accepts(token)) return false
    this.synthesisRequests++
    return true
  }
  frame(token: Turn) {
    if (!this.accepts(token)) return false
    this.bufferedMs += step
    return true
  }
  drain() {
    if (this.bufferedMs < step) return false
    this.bufferedMs -= step
    this.renderedMs += step
    return true
  }
  confirm(token: Turn, ms: number) {
    if (!this.accepts(token) || ms < this.confirmedMs || ms > this.renderedMs) return false
    this.confirmedMs = ms
    return true
  }
  interrupt(token: Turn) {
    if (!this.accepts(token)) return false
    this.bufferedMs = 0
    this.current = undefined
    token.cancel.abort()
    return true
  }
}

function evidence(confirmedMs: number, final: boolean) {
  // The exercise fixes the opportunity, eligibility, correctness and one known use.
  const actual = answer.includes('ran into a problem') ? 1 : 0
  const independent = confirmedMs >= ends[end] ? 0 :
    final && confirmedMs <= ends[start - 1] ? 1 : null
  const credit = Number(actual === 1 && independent === 1)
  const spoken = words.filter((_, i) => ends[i] <= confirmedMs).join(' ')
  return {actual, independent, credit, history: [
    {role: 'assistant', content: spoken}, {role: 'user', content: answer},
  ]}
}

function replay(trial: typeof trials[number], i: number) {
  const a = new Queue('alpha')
  const b = new Queue('beta')
  const first = a.open()
  const other = b.open()
  assert(!a.frame(other)) // same turn number, different caller
  assert(!a.sentence(first, false)) // unapproved content never reaches the synthesis queue
  assert.equal(a.synthesisRequests, 0)
  assert(a.sentence(first, true) && b.sentence(other, true))
  for (let t = 0; t < duration; t += step) assert(a.frame(first) && b.frame(other))
  assert(!a.confirm(first, duration)) // sent and queued, not rendered
  const stopMs = chrome ? chrome.turns[i].oldEndExclusive * 1000 / chrome.sampleRate : trial.stop
  for (let t = step; t <= stopMs; t += step) {
    assert(a.drain() && b.drain())
    if (!trial.dropLast || t <= stopMs - 120) assert(a.confirm(first, t))
  }
  assert(!a.confirm(first, step)) // regressive confirmation
  const confirmedMs = a.confirmedMs
  const flushedMs = a.bufferedMs
  assert(flushedMs > 0)
  const atCancel: number[] = []
  first.cancel.signal.addEventListener('abort', () => atCancel.push(a.bufferedMs))
  assert(a.interrupt(first))
  assert.deepEqual(atCancel, [0]) // local queue already empty before the cancel signal
  assert(!a.drain() && !a.frame(first))
  const outcome = evidence(confirmedMs, !trial.dropLast)
  assert.deepEqual([outcome.actual, outcome.independent, outcome.credit], trial.expected)
  assert(outcome.history[0].content.endsWith(' ' + trial.last))
  const next = a.open()
  const stale = {sentence: a.sentence(first, true), frame: a.frame(first),
    acknowledgement: a.confirm(first, 0), cancellation: a.interrupt(first)}
  assert(Object.values(stale).every(value => !value))
  assert(a.sentence(next, true) && a.frame(next) && a.drain())
  assert.equal(a.synthesisRequests, 2)
  while (b.drain()) { /* continue to end */ }
  assert(!other.cancel.signal.aborted && b.renderedMs === duration)
  const onset = userSpan[0] - stopMs
  return {id: trial.id, stopMs, confirmedMs, finalConfirmation: !trial.dropLast, flushedMs,
    cancelledLocally: first.cancel.signal.aborted, staleAccepted: stale, betaRenderedMs: b.renderedMs,
    spansMs: {assistantConfirmed: [onset, onset + confirmedMs], userFixture: userSpan},
    ...outcome}
}

// Negative control. Treating generated text as fully played corrupts two of three decisions.
const naive = evidence(duration, true)
const fullTextMismatches = trials.filter(t => t.expected[1] !== naive.independent).map(t => t.id)
assert.deepEqual(fullTextMismatches, ['before', 'inside'])
// If a final receipt disappears just before the phrase, an older prefix is insufficient.
assert.equal(evidence(1760, false).independent, null)
assert.equal(evidence(2160, true).independent, null)
assert.equal(evidence(duration, true).credit, 0)
const result = {
  scope: 'synthetic markers only; all offsets are media time, not latency',
  node: process.version, questions, wordEndsMs: ends, t08: trials.map(replay),
  fullTextMismatches, chrome, capture: testFrames(),
}
console.log(JSON.stringify(result, null, 2))
