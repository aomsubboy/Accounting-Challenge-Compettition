import { useState, useRef, useEffect, useLayoutEffect, useCallback } from 'react'
import { createRoot } from 'react-dom/client'
import { Timer } from 'lucide-react'
import { Header, Home, Rules, Modal } from './Home.tsx'
import { Ready, Active, Coaching, Summary, Review } from './Question.tsx'
import { unlock, play } from './sound.ts'
import {
  LIMIT,
  SIZE,
  bank,
  clock,
  restore,
  record,
  settle,
  advance,
  begin,
  fresh,
  points,
  total,
  questionIndex,
  storageKey,
  teamKey,
  type Run,
} from './exam.ts'
import './styles.css'

function Countdown({ deadline, expire, sound }: { deadline: number; expire: () => void; sound: boolean }) {
  const [ms, setMs] = useState(() => deadline - Date.now())
  const lastBeep = useRef(16)
  useLayoutEffect(() => {
    function tick() {
      const remaining = Math.min(LIMIT, Math.max(0, deadline - Date.now()))
      setMs(remaining)
      const seconds = Math.ceil(remaining / 1000)
      if (!seconds) {
        expire()
        return
      }
      if (seconds < lastBeep.current) {
        lastBeep.current = seconds
        if (sound) play('warning')
      }
    }
    tick()
    const id = window.setInterval(tick, 100)
    document.addEventListener('visibilitychange', tick)
    return () => {
      window.clearInterval(id)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [deadline, expire, sound])
  return (
    <div className={'countdown ' + (ms <= 15000 ? 'urgent' : ms <= 30000 ? 'caution' : '')}>
      <div className="time-track">
        <div style={{ transform: 'scaleX(' + Math.max(0, ms / LIMIT) + ')' }} />
      </div>
      <div className="timer" role="timer">
        <Timer size={25} />
        {clock(ms)}
      </div>
    </div>
  )
}

function App() {
  const [store, setStore] = useState(restore)
  const [saved, setSaved] = useState(true)
  const [focus, setFocus] = useState(false)
  const [dialog, setDialog] = useState<'rules' | 'leave' | number | null>(null)
  const [review, setReview] = useState<number | null>(null)
  const [archive, setArchive] = useState<number | null>(null)
  const set = archive ?? store.current
  const info = set && store.teams[teamKey(store.name)]?.[set]
  const run = info ? (archive ? info.last : info.run) : undefined
  const stage = run?.stage
  const results = run?.results ?? []
  const index = run ? questionIndex(run) : 0
  const question = set ? bank[(set - 1) * SIZE + index] : null
  const active = stage === 'active'
  const close = () => setDialog(null)
  useLayoutEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(store))
      setSaved(true)
    } catch {
      setSaved(false)
    }
  }, [store])
  useLayoutEffect(() => {
    window.scrollTo(0, 0)
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
  }, [stage, index, set, review])
  useEffect(() => {
    function changed() {
      setFocus(!!document.fullscreenElement)
    }
    function resume() {
      if (store.sound) unlock()
    }
    document.addEventListener('fullscreenchange', changed)
    window.addEventListener('pointerdown', resume)
    window.addEventListener('keydown', resume)
    return () => {
      document.removeEventListener('fullscreenchange', changed)
      window.removeEventListener('pointerdown', resume)
      window.removeEventListener('keydown', resume)
    }
  }, [store.sound])
  async function toggleFocus() {
    if (document.fullscreenElement) {
      await document.exitFullscreen()
      return
    }
    if (focus) {
      setFocus(false)
      return
    }
    setFocus(true)
    if (document.fullscreenEnabled) await document.documentElement.requestFullscreen().catch(() => {})
  }
  function home() {
    setReview(null)
    setArchive(null)
    close()
    setStore((s) => ({ ...s, current: null }))
  }
  function choose(n: number, r?: Run) {
    const existing = store.teams[teamKey(store.name)]?.[n]?.run
    if (r?.stage === 'summary') {
      setArchive(n)
      return
    }
    if (!r && existing && existing.stage !== 'summary' && dialog !== n) {
      setDialog(n)
      return
    }
    close()
    setArchive(null)
    setReview(null)
    const now = Date.now()
    const target = r?.stage === 'active' ? settle(r, n, null, now) : (r ?? fresh())
    setStore((s) => record(s, n, target))
  }
  const start = useCallback(() => {
    if (set && run?.stage === 'ready') {
      const now = Date.now()
      setStore((s) => record(s, set, begin(run, now)))
    }
  }, [set, run])
  const answer = useCallback(
    (choice: number | null) => {
      if (!set || run?.stage !== 'active') return
      const next = settle(run, set, choice, Date.now())
      if (next === run) return
      if (store.sound && next.results.at(-1)?.choice === null) play('finish')
      setDialog(null)
      setStore((s) =>
        s.teams[teamKey(s.name)]?.[set]?.run === run && s.current === set ? record(s, set, next) : s,
      )
    },
    [set, run, store.sound],
  )
  const expire = useCallback(() => answer(null), [answer])
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (
        dialog !== null ||
        e.repeat ||
        e.metaKey ||
        e.shiftKey ||
        e.ctrlKey ||
        e.altKey ||
        e.isComposing ||
        e.defaultPrevented
      )
        return
      const el = e.target as HTMLElement
      if (el.matches('input,textarea,select,[contenteditable]')) return
      if (e.key === 'Escape' && focus && !document.fullscreenElement) {
        setFocus(false)
        return
      }
      if (stage === 'ready' && (e.code === 'Space' || e.key === 'Enter') && !el.closest('button,a')) {
        e.preventDefault()
        start()
      }
      if (stage === 'active' && !document.querySelector('.toolbox[data-open]')) {
        const m = /^(?:Digit|Numpad)([1-4])$/.exec(e.code)
        if (m || /^[1-4]$/.test(e.key)) {
          e.preventDefault()
          answer(Number(m?.[1] ?? e.key))
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [dialog, stage, start, answer, focus])
  return (
    <div className={'arena ' + (focus ? 'focus ' : '') + (active ? 'playing' : '')}>
      <div className="top">
        <Header
          team={store.name.trim() || 'ทีมฝึกซ้อม'}
          score={run ? total(results) : undefined}
          delta={stage === 'coach' ? points(results[index]) : undefined}
          focus={focus}
          onFocus={toggleFocus}
          sound={store.sound}
          onSound={() => {
            if (!store.sound) unlock()
            setStore((s) => ({ ...s, sound: !s.sound }))
          }}
          onRules={() => setDialog('rules')}
          onHome={() => (active ? setDialog('leave') : home())}
        />
        {run && active && <Countdown deadline={run.deadline} expire={expire} sound={store.sound} />}
      </div>
      {!saved && <div role="alert">เบราว์เซอร์นี้บันทึกข้อมูลไม่ได้ ผลจะอยู่จนกว่าจะปิดหน้านี้</div>}
      {!run || !set || !question ? (
        <Home store={store} onName={(name) => setStore((s) => ({ ...s, name }))} choose={choose} />
      ) : stage === 'ready' ? (
        <Ready set={set} q={question} begin={start} />
      ) : active ? (
        <Active set={set} q={question} answer={answer} />
      ) : stage === 'coach' ? (
        <main className="exam-bound">
          <Coaching
            result={results[index]}
            last={index === SIZE - 1}
            next={() => setStore((s) => record(s, set, advance(run)))}
          />
        </main>
      ) : review !== null ? (
        <Review missed={results.filter((r) => points(r) < 0)} index={review} go={setReview} />
      ) : (
        <Summary
          results={results}
          home={home}
          set={set}
          restart={() => choose(set)}
          review={() => setReview(0)}
        />
      )}
      {dialog === 'rules' && <Rules close={close} />}
      {dialog !== null && dialog !== 'rules' && (
        <Modal title={dialog === 'leave' ? 'กลับหน้าหลัก?' : 'เริ่มเซตนี้ใหม่?'} close={close}>
          <p>
            {dialog === 'leave'
              ? 'ระบบบันทึกคำตอบไว้ให้ เวลาของข้อนี้จะยังเดินต่อ หากหมดเวลาก่อนกลับมาจะเสีย 1 คะแนน'
              : 'คำตอบรอบที่กำลังทำจะถูกล้าง คะแนนสูงสุดและผลรอบล่าสุดที่ทำครบจะยังอยู่'}
          </p>
          <div className="buttons-row">
            <button className="secondary" onClick={close}>
              ยกเลิก
            </button>
            <button className="primary" onClick={() => (dialog === 'leave' ? home() : choose(dialog))}>
              {dialog === 'leave' ? 'กลับหน้าหลัก' : 'เริ่มใหม่'}
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
