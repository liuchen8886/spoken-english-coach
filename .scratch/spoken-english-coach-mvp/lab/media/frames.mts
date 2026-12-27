// PCM fixture, framing and a local-filesystem counterexample for F. No audio device.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {
  mkdtempDisposableSync, existsSync, readFileSync, writeFileSync, renameSync, statSync,
} from 'node:fs'

const stepMs = 40
const bytes = 16_000 * 2 * stepMs / 1000
const segment = 2000 / stepMs
const digest = (buffer: Buffer) => createHash('sha256').update(buffer).digest('hex')

function* frame(chunks: Buffer[]) {
  let pending = Buffer.alloc(0)
  for (const chunk of chunks) {
    pending = Buffer.concat([pending, chunk])
    while (pending.length >= bytes) {
      yield pending.subarray(0, bytes)
      pending = pending.subarray(bytes)
    }
  }
  assert.equal(pending.length, 0, 'fixture ended mid-frame')
}

type Entry = {seq: number, length: number, checksum: string}
function seal(base: string, seq: number, buffer: Buffer): Entry {
  const name = base + '/' + seq
  writeFileSync(name + '.part', buffer, {flush: true, flag: 'wx', mode: 0o400})
  renameSync(name + '.part', name)
  return {seq, length: buffer.length, checksum: digest(buffer)}
}
function recover(base: string) {
  const index: Entry[] = JSON.parse(readFileSync(base + '/index.json', 'utf8'))
  const good: Buffer[] = []
  const missing: number[] = []
  for (const entry of index) {
    const path = base + '/' + entry.seq
    if (existsSync(path) && statSync(path).size === entry.length) {
      const payload = readFileSync(path)
      if (digest(payload) === entry.checksum) {
        good.push(payload)
        continue
      }
    }
    missing.push(entry.seq)
  }
  return {good, missing}
}

export function testFrames() {
  // 53 frames including 10 silent ones. Input callback boundaries intentionally drift.
  const pcm = Buffer.alloc(53 * bytes)
  for (let i = 0; i < 53; i++) {
    if (i < 12 || i >= 22) pcm.fill(i + 1, i * bytes, (i + 1) * bytes)
  }
  const parts = []
  for (let i = 0; i < pcm.length; i += 511) parts.push(pcm.subarray(i, i + 511))
  assert.throws(() => [...frame([Buffer.alloc(1279)])], /mid-frame/)

  const temp = mkdtempDisposableSync(import.meta.dirname + '/.frames-')
  try {
    const dir = temp.path
    const index = dir + '/index.json'
    const pending: Buffer[] = []
    let count = 0, framesAtFirstSeal = 0, silent = 0
    let first: Entry | undefined
    for (const packet of frame(parts)) {
      assert.equal(packet.byteLength, bytes)
      assert(packet.equals(pcm.subarray(count * bytes, (count + 1) * bytes)))
      if (packet.every(value => value === 0)) silent++
      count++
      pending.push(packet)
      if (pending.length === segment) {
        first = seal(dir, 0, Buffer.concat(pending))
        writeFileSync(index, JSON.stringify([first]), {flush: true})
        framesAtFirstSeal = count
        pending.length = 0
      }
    }
    assert(first)
    assert.deepEqual([count, silent, framesAtFirstSeal], [53, 10, 50])
    // Cut the process logically between file rename and registration.
    const tail = seal(dir, 1, Buffer.concat(pending))
    const partial = recover(dir)
    assert.equal(partial.good.length, 1)
    assert(partial.good[0].equals(pcm.subarray(0, 64000)))
    assert(existsSync(dir + '/1'))
    // End normally after the tail is registered, then lose that file.
    writeFileSync(index, JSON.stringify([first, tail]), {flush: true})
    const complete = recover(dir)
    assert(Buffer.concat(complete.good).equals(pcm))
    renameSync(dir + '/1', dir + '/missing')
    const lost = recover(dir)
    assert.deepEqual(lost.missing, [1])
    assert(lost.good[0].equals(partial.good[0]))
    writeFileSync(dir + '/1', Buffer.alloc(tail.length))
    const damaged = recover(dir)
    assert.deepEqual(damaged.missing, [1])

    // One elapsed clock per conversation. A 40 ms frame cannot run past 480 s.
    const startMs = 7654
    const retainMs = (ms: number) => Math.max(0, Math.min(stepMs, startMs + 480_000 - ms))
    const checks = [300_000, 300_040, 479_960, 479_961, 480_000].map(offset =>
      ({offset, retainBytes: pcm.subarray(0, retainMs(startMs + offset) * bytes / stepMs).length}))
    assert.deepEqual(checks.map(x => x.retainBytes), [1280, 1280, 1280, 1248, 0])
    return {stepMs, bytes, frames: count, silent, firstSegmentBytes: first.length,
      framesAtFirstSeal, tailBytes: tail.length,
      bytesRecoveredBeforeTailRegistration: partial.good[0].length,
      bytesRecoveredAfterTailRegistration: Buffer.concat(complete.good).length,
      missingSegments: lost.missing, corruptSegments: damaged.missing, timeChecksMs: checks}
  } finally {
    temp.remove()
  }
}
