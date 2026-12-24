import { useLayoutEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  ArrowLeft,
  ArrowLeftRight,
  Play,
  CircleCheck,
  CircleX,
  TimerOff,
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Hourglass,
  Trophy,
  Clock3,
  ListRestart,
  ChartNoAxesColumn,
  RotateCcw,
  TriangleAlert,
  BookOpenCheck,
  FileSearch,
  Factory,
  Landmark,
  Monitor,
  Scale,
} from 'lucide-react'
import {
  type Result,
  type Question,
  two,
  subjects,
  SIZE,
  bank,
  points,
  clock,
  summarize,
  total,
} from './exam.ts'
import { sources } from './sources.ts'
import { Link } from './Home.tsx'
import { Tools } from './Tools.tsx'

const icons = [BookOpenCheck, FileSearch, Factory, Landmark, Monitor, Scale]
function Subject({ q }: { q: Question }) {
  const Icon = icons[q.subject]
  return (
    <span className="subject">
      <Icon size={19} />
      {subjects[q.subject].name}
    </span>
  )
}
export function Ready({ set, q, begin }: { set: number; q: Question; begin: () => void }) {
  const i = ((q.id - 1) % SIZE) + 1
  return (
    <main className="gate enter">
      <div className="gate-card panel">
        <div className="set-label">SET {two(set)}</div>
        <h1>
          ข้อที่ {i}
          <span> / 20</span>
        </h1>
        <Subject q={q} />
        <button className="primary begin" onClick={begin}>
          <Play size={21} fill="currentColor" />
          พร้อมแล้ว เริ่มจับเวลา
        </button>
        <div className="hotkeys">
          หรือกด <kbd>Space</kbd> หรือ <kbd>Enter</kbd>
        </div>
      </div>
    </main>
  )
}
function DataTable({ rows }: { rows: string[][] }) {
  const wrapper = useRef<HTMLDivElement>(null)
  const [scrollable, setScrollable] = useState(false)
  useLayoutEffect(() => {
    const el = wrapper.current!
    const observer = new ResizeObserver(() => setScrollable(el.scrollWidth > el.clientWidth))
    observer.observe(el)
    observer.observe(el.firstElementChild!)
    return () => observer.disconnect()
  }, [])
  return (
    <>
      {scrollable && (
        <span className="table-hint">
          <ArrowLeftRight size={17} />
          เลื่อนซ้ายหรือขวาเพื่อดูตารางทั้งหมด
        </span>
      )}
      <div ref={wrapper} className="table-wrap" tabIndex={scrollable ? 0 : undefined}>
        <table>
          <thead>
            <tr>
              {rows[0].map((cell, j) => (
                <th scope="col" key={j}>
                  {cell}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.slice(1).map((row, r) => (
              <tr key={r}>
                {row.map((cell, j) => (
                  <td key={j}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
export function Prompt({ q }: { q: Question }) {
  return (
    <div className="prompt">
      {q.prompt.split('\n').map((line, i) =>
        line === '{table}' && q.table ? (
          <DataTable rows={q.table} key={i} />
        ) : (
          <p className={/^\([กขคงจ]\)/.test(line) ? 'indent' : ''} key={i}>
            {line}
          </p>
        ),
      )}
    </div>
  )
}
function Choices({ q, answer, result }: { q: Question; answer?: (v: number) => void; result?: Result }) {
  return (
    <div className="choices">
      {q.options.map((o, i) => {
        const key = i + 1
        const showAnswer = result && key === q.answer
        const selected = result?.choice === key
        return (
          <button
            key={i}
            disabled={!!result}
            className={'choice ' + (showAnswer ? 'right' : selected ? 'wrong' : '')}
            onClick={() => answer?.(key)}
          >
            <kbd>{key}</kbd>
            <span>
              {o}
              {q.id === 33 && key === 4 && <small>สำหรับการซ้อม สมมติว่า “ทั้ง (ก) (ข) และ (ค)”</small>}
            </span>
            {showAnswer ? (
              <CircleCheck aria-label="เฉลย" />
            ) : selected ? (
              <CircleX aria-label="คำตอบที่เลือก" />
            ) : null}
          </button>
        )
      })}
    </div>
  )
}
export function Active({ set, q, answer }: { set: number; q: Question; answer: (v: number) => void }) {
  return (
    <main className="exam-bound enter">
      <div className="question-card panel">
        <div className="question-top">
          <span className="set-label">SET {two(set)}</span>
          <strong>ข้อที่ {((q.id - 1) % SIZE) + 1} / 20</strong>
          <Subject q={q} />
        </div>
        <Prompt q={q} />
        {q.id === 51 && (
          <div className="note assumption">
            <TriangleAlert size={17} />
            สมมติฐานสำหรับการให้คะแนนข้อนี้ ให้คำนวณจากค่าเช่ารวมโดยยังไม่แยกเงินกู้ส่วนเพิ่ม แล้วเทียบกับวิธีตามมาตรฐานในเฉลย
          </div>
        )}
        <Choices q={q} answer={answer} />
      </div>
      <Tools />
    </main>
  )
}
export function Coaching({ result, next, last }: { result: Result; next?: () => void; last?: boolean }) {
  const q = bank[result.id - 1],
    good = points(result) > 0,
    expired = result.choice === null
  const Icon = good ? CircleCheck : expired ? TimerOff : CircleX
  const short = good && q.id !== 51
  return (
    <div className="coach enter">
      <div className={'result-banner ' + (good ? 'right' : 'wrong')}>
        <Icon size={32} />
        <div>
          <b>
            {good ? 'ตอบถูก' : expired ? 'หมดเวลา' : 'ตอบผิด'} {good ? '+3' : '−1'} คะแนน
          </b>
          <span>
            ข้อที่ {((q.id - 1) % SIZE) + 1} / 20 · ใช้เวลา {clock(result.elapsed)} นาที
          </span>
        </div>
        {next && (
          <button className="primary" onClick={next}>
            {last ? 'ดูสรุปผล' : 'ไปข้อถัดไป'}
            <ArrowRight size={18} />
          </button>
        )}
      </div>
      <details className="recall panel">
        <summary>
          <BookOpen size={18} />
          ดูโจทย์และตัวเลือกข้อ {q.id}
          <ChevronDown size={19} />
        </summary>
        <Prompt q={q} />
        <Choices q={q} result={result} />
      </details>
      {!good && (
        <section className="lesson panel miss">
          <h2>
            <Icon />
            {expired ? 'จุดที่มักทำให้เสียเวลา' : 'ทำไมข้อที่เลือกถึงผิด'}
          </h2>
          {result.choice && (
            <div className="respond">
              <kbd>{result.choice}</kbd>
              <span>{q.options[result.choice - 1]}</span>
            </div>
          )}
          <p>{expired ? q.hint : q.feedback[result.choice! - 1]}</p>
        </section>
      )}
      <section className="lesson panel solution">
        <h2>
          <CircleCheck />
          {good ? 'สรุปหลักการ' : 'เฉลยและวิธีคิดที่ถูกต้อง'}
        </h2>
        {(q.incomplete || q.note) && (
          <div className="note">
            <TriangleAlert size={17} />
            <span>
              {q.incomplete ? 'ต้นฉบับข้อ ' + q.id + ' มีบางส่วนขาดหาย ' : ''}
              {q.note}
            </span>
          </div>
        )}
        <div className="respond">
          <kbd>{q.answer}</kbd>
          <span>{q.id === 33 ? '(ก) (ข) และ (ค) ตามสมมติฐานของสนามซ้อม' : q.options[q.answer - 1]}</span>
        </div>
        <p>{q.principle}</p>
        {q.steps.length > 0 &&
          (short ? (
            <details className="steps">
              <summary>
                ดูวิธีคิดทีละขั้น <ChevronDown size={16} />
              </summary>
              <Steps steps={q.steps} />
            </details>
          ) : (
            <Steps steps={q.steps} />
          ))}
      </section>
      <section className="references">
        <h2>
          <BookOpen size={19} />
          อ้างอิงมาตรฐาน / กฎหมาย
        </h2>
        <Link href={sources[q.id]}>{q.reference}</Link>
      </section>
    </div>
  )
}
function Steps({ steps }: { steps: string[] }) {
  return (
    <ol>
      {steps.map((step) => (
        <li key={step}>{step}</li>
      ))}
    </ol>
  )
}
export function Summary({
  set,
  results,
  home,
  restart,
  review,
}: {
  set: number
  results: Result[]
  home: () => void
  restart: () => void
  review: () => void
}) {
  const { correct, wrong, timeout, average, accuracy } = summarize(results)
  return (
    <main className="exam-bound summary enter">
      <div className="summary-title">
        <h1>สรุปผลการซ้อม</h1>
        <span className="set-label">SET {two(set)}</span>
      </div>
      <div className="score-summary panel">
        <div className="champion">
          <span>
            <Trophy size={21} />
            คะแนนรวม
          </span>
          <strong>
            {total(results)} <small>/ 60</small>
          </strong>
          <small>ต่ำสุด −20 คะแนน</small>
        </div>
        <div className="numbers">
          <div>
            <CircleCheck color="#059669" />
            <b>{correct}</b>ตอบถูก
          </div>
          <div>
            <CircleX color="#dc3545" />
            <b>{wrong}</b>ตอบผิด
          </div>
          <div>
            <Hourglass color="#d58c0c" />
            <b>{timeout}</b>หมดเวลา
          </div>
          <div>
            <Clock3 />
            <b>{clock(average * 1000)}</b>เฉลี่ยต่อข้อ
          </div>
        </div>
      </div>
      <section className="panel breakdown">
        <h2>
          <ChartNoAxesColumn /> ความแม่นยำแยกตามวิชา
        </h2>
        <div className="stat-row stat-head">
          <span>วิชาและสัดส่วน TAC</span>
          <span />
          <span>ถูก / ทั้งหมด</span>
          <span>แม่นยำ</span>
        </div>
        {accuracy.map((s) => (
          <div className="stat-row" key={s.name}>
            <span>
              {s.name} <small>({s.weight}%)</small>
            </span>
            <div className="meter">
              <i style={{ width: (s.percent ?? 0) + '%' }} />
            </div>
            <span>{s.count ? s.right + ' / ' + s.count : 'ไม่มีข้อ'}</span>
            <strong>{s.percent === null ? '—' : s.percent + '%'}</strong>
          </div>
        ))}
      </section>
      <div className="summary-controls">
        <button className="secondary" onClick={home}>
          <ArrowLeft size={17} />
          หน้าหลัก
        </button>
        <button className="secondary" onClick={restart}>
          <RotateCcw size={18} />
          ซ้อมอีกครั้ง
        </button>
        <button className="primary" disabled={correct === SIZE} onClick={review}>
          <ListRestart size={19} />
          {correct === SIZE ? 'ตอบถูกครบทุกข้อ' : 'ทบทวนเฉพาะข้อที่ตอบผิดและหมดเวลา'}
        </button>
      </div>
    </main>
  )
}
export function Review({
  missed,
  index,
  go,
}: {
  missed: Result[]
  index: number
  go: (index: number | null) => void
}) {
  return (
    <main className="exam-bound review">
      <div className="review-controls">
        <button className="secondary" onClick={() => go(null)}>
          <ArrowLeft size={18} />
          สรุปผล
        </button>
        <b>
          ทบทวน {index + 1} / {missed.length}
        </b>
        <button className="secondary" aria-label="ข้อก่อนหน้า" disabled={!index} onClick={() => go(index - 1)}>
          <ChevronLeft />
        </button>
        <button
          className="secondary"
          aria-label="ข้อถัดไป"
          disabled={index === missed.length - 1}
          onClick={() => go(index + 1)}
        >
          <ChevronRight />
        </button>
      </div>
      <div className="review-picker">
        {missed.map((r, i) => (
          <button key={r.id} aria-current={i === index} onClick={() => go(i)}>
            {r.id}
          </button>
        ))}
      </div>
      <Coaching result={missed[index]} key={index} />
    </main>
  )
}
