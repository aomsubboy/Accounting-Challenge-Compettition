import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  bank,
  subjects,
  fresh,
  begin,
  advance,
  settle,
  points,
  total,
  summarize,
  clock,
  record,
  newStore,
  teamKey,
} from '../src/exam.ts'
import { sources } from '../src/sources.ts'
import { clearCalc, calculate } from '../src/calculator.ts'
test('full bank, one lesson per question and one explanation per distractor', () => {
  assert.equal(bank.length, 60)
  bank.forEach((q, i) => {
    assert.equal(q.id, i + 1)
    assert.equal(new URL(sources[q.id]).protocol, 'https:')
    assert.equal(q.options.filter(Boolean).length, 4)
    assert.equal(q.feedback.filter(Boolean).length, 3)
    assert.equal(q.feedback[q.answer - 1], '')
    assert.ok(q.reference && q.hint && q.principle && q.subject >= 0)
    if (q.table) for (const row of q.table) assert.equal(row.length, q.table[0].length)
  })
  assert.deepEqual(
    bank.filter((q) => q.incomplete).map((q) => q.id),
    [2, 31, 33, 34, 35, 56, 60],
  )
  assert.deepEqual(
    bank.filter((q) => q.table).map((q) => q.id),
    [37, 53, 54],
  )
  subjects.forEach((s, i) => assert.equal(bank.filter((q) => q.subject === i).length, (60 * s.weight) / 100))
  assert.equal(new Set(subjects.flatMap((s) => s.ids)).size, 60)
})
test('gate, no double submission, exact deadline and background tab throttling', () => {
  const gate = fresh()
  assert.equal(settle(gate, 1, 1, 90), gate)
  const run = begin(gate, 1000)
  assert.equal(begin(run, 1100), run)
  assert.equal(clock(run.deadline - 1000), '02:00')
  assert.equal(clock(1), '00:01')
  assert.equal(settle(run, 1, null, 120999), run)
  const win = settle(run, 1, 4, 120999)
  assert.equal(points(win.results[0]), 3)
  assert.equal(settle(win, 1, 2, 121000), win)
  for (const t of [121000, 500000]) {
    const missed = settle(run, 1, 4, t)
    assert.deepEqual(missed.results, [{ id: 1, choice: null, elapsed: 120000 }])
    assert.equal(total(missed.results), -1)
  }
})
function complete(set, choice) {
  let r = fresh()
  for (let i = 0; i < 20; i++) {
    const q = bank[(set - 1) * 20 + i]
    const answer = choice(q, i)
    r = advance(settle(begin(r, 0), set, answer, answer === null ? 120000 : 20000))
  }
  assert.equal(r.stage, 'summary')
  return r
}
test('score bounds, no empty subject bias and independent bests across sets and teams', () => {
  const bad = complete(1, () => null),
    good = complete(1, (q) => q.answer)
  assert.equal(total(bad.results), -20)
  assert.equal(total(good.results), 60)
  assert.equal(summarize(good.results).accuracy[4].percent, null)
  const r = complete(2, (q, i) => (i === 0 ? null : i === 1 ? (q.answer % 4) + 1 : q.answer))
  const s = summarize(r.results)
  assert.deepEqual([s.correct, s.wrong, s.timeout, s.average, total(r.results)], [18, 1, 1, 25, 52])
  assert.equal(s.accuracy[3].percent, 0)
  let store = record(newStore(), 1, bad)
  assert.equal(store.teams[teamKey('')][1].best, -20)
  store = record(record(store, 1, good), 1, bad)
  store = record({ ...store, name: 'B' }, 2, r)
  assert.equal(store.teams[teamKey('')][1].best, 60)
  assert.equal(store.teams[teamKey('B')][2].best, 52)
  assert.equal(store.teams[teamKey('B')][1], undefined)
})
test('basic calculator, percentages, clear entry, invalid inputs', () => {
  for (const [seq, expected] of [
    ['12+3=', '15'],
    ['200−15%=', '170'],
    ['25×8%=', '2'],
    ['81√', '9'],
    ['8÷0=', 'Error'],
    ['2−3=√', 'Error'],
    ['7+4C2=', '2'],
    ['1.2×5=', '6'],
    ['2+4√+1=', '5'],
    ['5+×2=', '10'],
    ['2+3×5=', '25'],
  ])
    assert.equal([...seq].reduce(calculate, clearCalc()).display, expected)
  assert.equal(['2', '+', '4', 'CE', '1', '='].reduce(calculate, clearCalc()).display, '3')
})
