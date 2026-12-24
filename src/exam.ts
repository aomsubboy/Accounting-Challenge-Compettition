import { lessons } from './coaching.ts'
import questions from './questions.json' with { type: 'json' }

export const SIZE = 20
export const LIMIT = 120_000
export const subjects = [
  { name: 'การบัญชีการเงิน', weight: 20, ids: [1, 2, 3, 4, 5, 6, 31, 32, 33, 34, 51, 52] },
  { name: 'การสอบบัญชี', weight: 20, ids: [13, 14, 15, 16, 17, 18, 39, 40, 41, 42, 55, 56] },
  { name: 'การบัญชีต้นทุนและบัญชีบริหาร', weight: 20, ids: [7, 8, 9, 10, 11, 12, 35, 36, 37, 38, 53, 54] },
  { name: 'การภาษีอากร', weight: 15, ids: [19, 20, 21, 22, 43, 44, 45, 57, 58] },
  { name: 'ระบบสารสนเทศทางการบัญชี (AIS)', weight: 15, ids: [23, 24, 25, 26, 27, 46, 47, 48, 59] },
  { name: 'จรรยาบรรณวิชาชีพและกฎหมายที่เกี่ยวข้อง', weight: 10, ids: [28, 29, 30, 49, 50, 60] },
]
export const bank = questions.map((q) => ({
  ...q,
  ...lessons[q.id],
  subject: subjects.findIndex((s) => s.ids.includes(q.id)),
  incomplete: q.options.some((o) => o.includes('ขาดหายจากต้นฉบับ')),
}))
export type Question = (typeof bank)[number]
export type Result = { id: number; choice: number | null; elapsed: number }
export type Run = {
  stage: 'ready' | 'active' | 'coach' | 'summary'
  results: Result[]
  deadline: number
}
export type RecordSet = { best?: number; run?: Run; last?: Run }
export type Store = {
  name: string
  sound: boolean
  current: number | null
  teams: Record<string, Record<number, RecordSet>>
}
export const fresh = (): Run => ({ stage: 'ready', results: [], deadline: 0 })
export const newStore = (): Store => ({ name: '', sound: true, current: null, teams: {} })
export const teamKey = (name: string) => 'team-' + name.trim().normalize('NFC')
export const points = (r: Result) => (bank[r.id - 1].answer === r.choice ? 3 : -1)
export const total = (results: Result[]) => results.reduce((s, r) => s + points(r), 0)
export const two = (value: number) => String(value).padStart(2, '0')
export const clock = (ms: number) => {
  const s = Math.ceil(Math.max(0, ms) / 1000)
  return two(Math.floor(s / 60)) + ':' + two(s % 60)
}
export function questionIndex(run: Run) {
  return run.results.length - Number(run.stage === 'coach' || run.stage === 'summary')
}
export function begin(run: Run, now: number): Run {
  return run.stage === 'ready' ? { ...run, stage: 'active', deadline: now + LIMIT } : run
}
export function settle(run: Run, set: number, choice: number | null, now: number): Run {
  if (run.stage !== 'active' || (choice === null && now < run.deadline)) return run
  const result = {
    id: (set - 1) * SIZE + run.results.length + 1,
    choice: now >= run.deadline ? null : choice,
    elapsed: Math.min(LIMIT, Math.max(0, LIMIT + now - run.deadline)),
  }
  return { stage: 'coach', deadline: 0, results: [...run.results, result] }
}
export function advance(run: Run): Run {
  if (run.stage !== 'coach') return run
  return { ...run, stage: run.results.length === SIZE ? 'summary' : 'ready' }
}
export function record(store: Store, set: number, run: Run): Store {
  const key = teamKey(store.name)
  const records = store.teams[key]
  const updated = { ...records?.[set], run }
  if (run.results.length === SIZE) {
    updated.best = Math.max(updated.best ?? -SIZE, total(run.results))
    updated.last = { ...run, stage: 'summary' }
  }
  return { ...store, current: set, teams: { ...store.teams, [key]: { ...records, [set]: updated } } }
}
export function summarize(results: Result[]) {
  const correct = results.filter((r) => points(r) > 0).length
  const timeout = results.filter((r) => r.choice === null).length
  const average = Math.round(results.reduce((s, r) => s + r.elapsed, 0) / results.length / 1000)
  const accuracy = subjects.map((s, i) => {
    const rs = results.filter((r) => bank[r.id - 1].subject === i)
    const right = rs.filter((r) => points(r) > 0).length
    return {
      ...s,
      right,
      count: rs.length,
      percent: rs.length ? Math.round((right / rs.length) * 100) : null,
    }
  })
  return { correct, timeout, wrong: results.length - correct - timeout, average, accuracy }
}
export const storageKey = 'tac-arena-2027-v1'
export function restore(): Store {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || 'null')
    if (
      saved &&
      typeof saved.name === 'string' &&
      saved.teams &&
      (saved.current === null || saved.teams[teamKey(saved.name)]?.[saved.current]?.run)
    )
      return saved
  } catch {
    /* Use in-memory state when storage is unavailable. */
  }
  return newStore()
}
