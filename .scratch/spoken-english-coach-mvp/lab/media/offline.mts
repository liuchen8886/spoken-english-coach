import {execFileSync} from 'node:child_process'
import {mkdtempDisposableSync, writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'

type Schedule = {duration: number, stop: number, resume: number, next: number}
const rate = 24_000

// Inside a local page. No microphone or speaker.
async function render(schedules: Schedule[], sampleRate: number) {
  const samples = (ms: number) => ms * sampleRate / 1000
  function marker(context: OfflineAudioContext, destination: AudioNode, channel: number,
                  value: number, start: number, length: number, speed = 1) {
    const source = context.createBufferSource()
    source.buffer = context.createBuffer(1, samples(length), sampleRate)
    source.buffer.getChannelData(0).fill(value)
    source.playbackRate.value = speed
    source.connect(destination, 0, channel)
    source.start(start / 1000)
    return source
  }
  // Extra probe one ms before the phrase end. Observe the stop position,
  // without assuming a particular browser render quantum.
  const edge = {...schedules[1], stop: schedules[1].stop - 1}
  const turns = await Promise.all([...schedules, edge].map(async plan => {
    const end = Math.max(plan.duration, plan.resume + plan.next) + 160
    const context = new OfflineAudioContext(2, samples(end), sampleRate)
    const lanes = context.createChannelMerger(2)
    lanes.connect(context.destination)
    const old = marker(context, lanes, 0, 0.25, 0, plan.duration)
    marker(context, lanes, 1, 0.5, 0, end)
    // Pause on a 128-sample render boundary and stop just the old source.
    const atCut = context.suspend(plan.stop / 1000)
    const done = context.startRendering()
    await atCut
    const cutSample = Math.round(context.currentTime * sampleRate)
    old.stop()
    marker(context, lanes, 0, -0.25, plan.resume, plan.next)
    await context.resume()
    const result = await done
    const a = result.getChannelData(0)
    const b = result.getChannelData(1)
    let wrongA = 0
    let wrongB = 0
    for (let i = 0; i < result.length; i++) {
      const newTurn = i >= samples(plan.resume) && i < samples(plan.resume + plan.next)
      if (a[i] !== (i < samples(plan.stop) ? 0.25 : newTurn ? -0.25 : 0)) wrongA++
      if (b[i] !== 0.5) wrongB++
    }
    return {cutSample, oldEndExclusive: a.lastIndexOf(0.25) + 1,
      nextStart: a.indexOf(-0.25), samplesPerLane: result.length, wrongA, wrongB}
  }))
  const speeds = await Promise.all([0.8, 1.2].map(async speed => {
    const context = new OfflineAudioContext(1, samples(2000), sampleRate)
    marker(context, context.destination, 0, 0.5, 0, 1200, speed)
    const data = (await context.startRendering()).getChannelData(0)
    return {speed, sourceSamples: samples(1200), nonzeroSamples: data.filter(x => x !== 0).length}
  }))
  const observed = turns.pop()!
  const requested = samples(edge.stop)
  const edgeProbe = {requestedMs: edge.stop, requested, ...observed,
    extraSamples: observed.oldEndExclusive - requested}
  return {turns, speeds, edgeProbe}
}

export function chromeTest(plans: Schedule[]) {
  const chrome = process.env.CHROME_BIN ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
  const temp = mkdtempDisposableSync(import.meta.dirname + '/.chrome-')
  try {
    const html = temp.path + '/probe.html'
    // Keep virtual timers active while Web Audio runs on its own thread.
    // Only numeric schedules and this local renderer enter the temporary profile.
    writeFileSync(html, `<!doctype html>
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'">
<pre>pending</pre>
<script>
const keepAlive = setInterval(() => {}, 1);
(${render.toString()})(${JSON.stringify(plans)},${rate}).then(x =>
  document.querySelector('pre').textContent=JSON.stringify(x)).catch(e=>document.querySelector('pre').textContent=String(e)).finally(()=>clearInterval(keepAlive))
</script>`)
    const {PATH, HOME, TMPDIR, LANG} = process.env
    const options = {encoding: 'utf8', timeout: 15000, stdio: 'pipe',
      env: {PATH, HOME, TMPDIR, LANG}} as const
    const version = execFileSync(chrome, ['--version'], options).trim()
    const dom = execFileSync(chrome, [
      '--headless', '--no-first-run', '--disable-background-networking', '--disable-sync',
      '--disable-component-update', '--host-resolver-rules=MAP * ~NOTFOUND', '--mute-audio',
      '--disable-gpu', '--user-data-dir=' + temp.path + '/profile', '--virtual-time-budget=5000',
      '--dump-dom', pathToFileURL(html).href,
    ], options)
    const text = dom.match(/<pre>(.*?)<\/pre>/)?.[1]
    assert(text && text !== 'pending', 'Chrome did not finish offline rendering')
    const result: Awaited<ReturnType<typeof render>> = JSON.parse(text)
    assert.equal(result.turns.length, plans.length)
    for (const [i, turn] of result.turns.entries()) {
      assert.equal(turn.wrongA, 0, JSON.stringify(turn))
      assert.equal(turn.wrongB, 0)
      assert.equal(turn.oldEndExclusive, plans[i].stop * rate / 1000)
      assert.equal(turn.nextStart, plans[i].resume * rate / 1000)
    }
    const probe = result.edgeProbe
    assert.equal(probe.wrongB, 0)
    assert.equal(probe.wrongA, Math.abs(probe.extraSamples))
    assert.equal(result.speeds.length, 2)
    for (const speed of result.speeds)
      assert(Math.abs(speed.nonzeroSamples - speed.sourceSamples / speed.speed) <= 1)
    return {version, sampleRate: rate, ...result}
  } finally {
    temp.remove()
  }
}
