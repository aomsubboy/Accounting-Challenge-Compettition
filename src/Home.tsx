import {
  BookOpen,
  UsersRound,
  Pencil,
  Layers,
  Clock3,
  Files,
  ArrowRight,
  TimerOff,
  Trophy,
  CircleCheck,
  CircleX,
  ListChecks,
  RotateCcw,
  ChartNoAxesColumn,
  X,
  ExternalLink,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  House,
} from 'lucide-react'
import { useRef, useEffect, type ReactNode } from 'react'
import { two, teamKey, subjects, SIZE, type Store, type Run } from './exam.ts'
import { rulesUrl, financial, audit } from './sources.ts'

export function Crest() {
  return (
    <svg className="crest" viewBox="0 0 48 54" aria-hidden="true">
      <defs>
        <linearGradient id="gold" x2=".65" y2="1">
          <stop stopColor="#ffe599" />
          <stop offset=".55" stopColor="#e6bb4d" />
          <stop offset="1" stopColor="#bc8623" />
        </linearGradient>
      </defs>
      <path d="M24 1 46 8v17c0 13-12 22-22 28C14 47 2 38 2 25V8Z" fill="url(#gold)" />
      <path d="M24 5 42 11v14c0 10-9 18-18 23C15 43 6 35 6 25V11Z" fill="#0F1E3D" />
      <path d="M16 14h16v6q0 8-6 10v4h4v3H18v-3h4v-4q-6-2-6-10z" fill="url(#gold)" />
      <path d="M18 17h-6q0 9 9 10m9-10h6q0 9-9 10" stroke="#ebc564" strokeWidth="2.4" fill="none" />
    </svg>
  )
}
type HeaderProps = {
  sound: boolean
  onSound: () => void
  focus: boolean
  onFocus: () => void
  onRules: () => void
  onHome: () => void
  score?: number
  delta?: number
  team: string
}
export function Header({ sound, onSound, focus, onFocus, onRules, onHome, score, delta, team }: HeaderProps) {
  return (
    <header className={score === undefined ? 'mast' : 'mast game'}>
      <div className="wrap nav">
        <div className="brand">
          <Crest />
          <span>
            TAC <b>ARENA</b>
          </span>
        </div>
        {score !== undefined && (
          <button className="home-link" aria-label="กลับหน้าแรก" onClick={onHome}>
            <House size={18} />
            <span>หน้าหลัก</span>
          </button>
        )}
        {score !== undefined && (
          <div className="team-tag">
            <UsersRound size={17} />
            {team}
          </div>
        )}
        <div className="nav-actions">
          {score === undefined && (
            <>
              <button className="rules" onClick={onRules} aria-label="กติกาการซ้อม">
                <BookOpen size={19} />
                <span>กติกาการซ้อม</span>
              </button>
              <i />
            </>
          )}
          <button
            className="sound"
            role="switch"
            aria-checked={sound}
            aria-label="เสียงแจ้งเตือน"
            title={sound ? 'ปิดเสียงแจ้งเตือน' : 'เปิดเสียงแจ้งเตือน'}
            onClick={onSound}
          >
            {sound ? <Volume2 size={20} /> : <VolumeX size={20} />}
            <span>เสียงเตือน</span>
            <b />
          </button>
          <button
            className="focus-btn"
            aria-label="โหมดเต็มจอ"
            title="โหมดเต็มจอ"
            aria-pressed={focus}
            onClick={onFocus}
          >
            {focus ? <Minimize size={18} /> : <Maximize size={18} />}
          </button>
          {score !== undefined && (
            <div className="live">
              <Trophy size={21} />
              <span>คะแนน</span>
              <strong>{score}</strong>
              {delta && <b className={delta > 0 ? 'positive' : 'negative'}>{delta > 0 ? '+3' : '−1'}</b>}
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
type HomeProps = { store: Store; onName: (name: string) => void; choose: (set: number, run?: Run) => void }
export function Scoring() {
  return (
    <div className="scoring">
      <span>
        <CircleCheck />
        ตอบถูก <b>+3</b>
      </span>
      <span>
        <CircleX />
        ตอบผิด <b>−1</b>
      </span>
      <span>
        <TimerOff />
        หมดเวลา <b>−1</b>
      </span>
    </div>
  )
}
export function Home({ store, onName, choose }: HomeProps) {
  const records = store.teams[teamKey(store.name)]
  return (
    <main>
      <div className="hero">
        <div className="wrap">
          <div className="eyebrow">
            <em /> COMPETITION SIMULATOR
          </div>
          <h1>
            Thailand Accounting
            <br />
            Challenge <span>2027</span>
          </h1>
          <div className="metrics">
            <span>
              <Layers />3 ชุดข้อสอบ
            </span>
            <i />
            <span>
              <Files />
              60 ข้อ
            </span>
            <i />
            <span>
              <Clock3 />2 นาที / ข้อ
            </span>
          </div>
        </div>
      </div>
      <section className="wrap lobby">
        <div className="section-head">
          <h2>เลือกชุดข้อสอบ</h2>
          <label>
            <UsersRound size={21} />
            ชื่อทีม
            <span>
              <input
                aria-label="ชื่อทีม"
                maxLength={40}
                placeholder="กรอกชื่อทีมของคุณ"
                value={store.name}
                onChange={(e) => onName(e.target.value)}
              />
              <Pencil size={16} />
            </span>
          </label>
        </div>
        <div className="set-grid">
          {[1, 2, 3].map((set) => {
            const info = records?.[set]
            const active = info?.run && info.run.stage !== 'summary' ? info.run : undefined
            const completed = !!info?.last
            return (
              <article className="set-card" key={set}>
                <div className="set-top">
                  <div className="ribbon">
                    <strong>
                      SET <b>{two(set)}</b>
                    </strong>
                  </div>
                  <span className={'status ' + (active ? 'ongoing' : completed ? 'done' : '')}>
                    {active ? 'ทำแล้ว ' + active.results.length + '/20' : completed ? 'ทำครบแล้ว' : 'ยังไม่เริ่ม'}
                  </span>
                </div>
                <div className="set-body">
                  <div className="range">
                    <h3>
                      ข้อที่ {(set - 1) * SIZE + 1}–{set * SIZE}
                    </h3>
                    <span>
                      <ListChecks size={18} />
                      20 ข้อ
                    </span>
                  </div>
                  <div className="high">
                    <Trophy size={19} />
                    คะแนนสูงสุด
                    <span>
                      <strong>{info?.best ?? '—'}</strong> / 60
                    </span>
                  </div>
                  <button className="primary start-set" onClick={() => choose(set, active)}>
                    {active ? 'ทำต่อ' : completed ? 'ซ้อมอีกครั้ง' : 'เริ่มทำข้อสอบ'}
                    <ArrowRight size={19} />
                  </button>
                  {(active || completed) && (
                    <div className="extra">
                      {active && (
                        <button onClick={() => choose(set)}>
                          <RotateCcw size={15} />
                          เริ่มใหม่
                        </button>
                      )}
                      {completed && (
                        <button onClick={() => choose(set, info.last)}>
                          <ChartNoAxesColumn size={16} />
                          ดูผลล่าสุด
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </article>
            )
          })}
        </div>
        <Scoring />
      </section>
    </main>
  )
}
export function Modal({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = dialog.current!
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      ref={dialog}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === dialog.current) close()
      }}
    >
      <div className="modal-inner">
        <div className="modal-title">
          <h2>{title}</h2>
          <button aria-label="ปิด" onClick={close}>
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
export function Link({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children} <ExternalLink size={15} />
    </a>
  )
}
export function Rules({ close }: { close: () => void }) {
  return (
    <Modal title="กติกาการซ้อม" close={close}>
      <p>ตั้งชื่อทีมเพื่อแยกสถิติ หรือเว้นว่างเพื่อซ้อมในชื่อ “ทีมฝึกซ้อม” ระบบเก็บผลในเบราว์เซอร์นี้ เปลี่ยนชื่อกลับเพื่อดูสถิติเดิม</p>
      <Scoring />
      <ol>
        <li>
          เลือกหนึ่งเซต มี 20 ข้อ กดปุ่มพร้อม หรือใช้ <kbd>Space</kbd> / <kbd>Enter</kbd> เพื่อเปิดโจทย์และเริ่มจับเวลา 2
          นาทีต่อข้อ
        </li>
        <li>
          คลิกคำตอบหรือกด <kbd>1</kbd> – <kbd>4</kbd> เพื่อส่งทันที ย้อนกลับไปแก้ไม่ได้
          เวลาเดินต่อแม้สลับหน้าหรือออกจากข้อที่เริ่มแล้ว
        </li>
        <li>
          ใช้เครื่องคิดเลขและกระดาษทดได้ทุกข้อ กด <kbd>Esc</kbd> เพื่อปิดเครื่องมือแล้วใช้ปุ่มตัวเลขตอบอีกครั้ง
        </li>
        <li>เมื่อเหลือ 30 วินาที นาฬิกาจะเปลี่ยนเป็นสีเหลือง และจะเตือนเป็นสีแดงพร้อมเสียงใน 15 วินาทีสุดท้ายหากเปิดเสียงไว้</li>
      </ol>
      <h3>คะแนนและสัดส่วนวิชา</h3>
      <p>
        คะแนนต่อเซต −20 ถึง 60 คะแนน ความแม่นยำคิดจากจำนวนข้อที่ตอบถูกในแต่ละวิชา เปอร์เซ็นต์ด้านล่างคือสัดส่วนเนื้อหาทั้ง 60 ข้อ
      </p>
      {subjects.map((s) => (
        <div className="subject-weight" key={s.name}>
          {s.name}
          <b>{s.weight}%</b>
        </div>
      ))}
      <h3>ที่มาของโจทย์และแนวเฉลย</h3>
      <p>
        จัดเซตใหม่จากไฟล์รวมข้อสอบ Thailand Accounting Challenge 2026 โดยคงตัวเลือกเดิมทั้งหมด แนวเฉลยจัดทำเพื่อฝึกซ้อม
        ไม่มีเฉลยทางการแนบมากับไฟล์
      </p>
      <p>
        ข้อ 2, 31, 33, 34, 35, 56 และ 60 มีข้อความบางส่วนขาดหาย ข้อ 33 และ 51 ใช้เกณฑ์ให้คะแนนสมมติพร้อมคำชี้แจงในเฉลย
      </p>
      <p>
        <Link href={rulesUrl}>ระเบียบ TAC 2027</Link> รอบชิงจริงมี 15 ข้อ เวลาของแต่ละข้ออาจต่างกัน
        สนามซ้อมนี้ใช้เกณฑ์คะแนนเดียวกับรอบชิง
      </p>
      <p>
        <Link href={financial}>TAS และ TFRS</Link> สำหรับรอบเริ่มตั้งแต่ 1 มกราคม 2569
        กรอบแนวคิดสำหรับการรายงานทางการเงินสำหรับรอบเริ่มตั้งแต่ 1 มกราคม 2564 และ <Link href={audit}>TSA</Link>{' '}
        สำหรับรอบสิ้นสุดตั้งแต่ 31 ธันวาคม 2568
      </p>
      <button className="primary" onClick={close}>
        เข้าใจแล้ว
      </button>
    </Modal>
  )
}
