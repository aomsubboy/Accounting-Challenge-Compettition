import { useState, useRef, useEffect, type ReactNode, type PointerEvent } from 'react'
import { Calculator, NotebookPen, GripHorizontal, X, Trash2, Delete } from 'lucide-react'
import { calculate, clearCalc } from './calculator.ts'

type Tool = 'pad' | 'calc'
function Popup({
  title,
  close,
  children,
  tool,
}: {
  title: string
  close: () => void
  children: ReactNode
  tool: Tool
}) {
  const ref = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number; y: number } | null>(null)
  function move(left: number, top: number) {
    const node = ref.current!
    node.style.left = Math.max(8, Math.min(innerWidth - node.offsetWidth - 8, left)) + 'px'
    node.style.top = Math.max(8, Math.min(innerHeight - node.offsetHeight - 8, top)) + 'px'
    node.style.bottom = node.style.right = 'auto'
  }
  useEffect(() => {
    const fit = () => {
      const node = ref.current!
      move(node.offsetLeft, node.offsetTop)
    }
    window.addEventListener('resize', fit)
    ref.current?.querySelector('textarea')?.focus()
    return () => window.removeEventListener('resize', fit)
  }, [])
  function start(e: PointerEvent<HTMLDivElement>) {
    if ((e.target as HTMLElement).closest('button')) return
    const rect = ref.current!.getBoundingClientRect()
    drag.current = { x: e.clientX - rect.left, y: e.clientY - rect.top }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  return (
    <div ref={ref} role="dialog" aria-label={title} className={'popup ' + tool}>
      <div
        className="handle"
        onPointerDown={start}
        onPointerMove={(e) => {
          if (drag.current) move(e.clientX - drag.current.x, e.clientY - drag.current.y)
        }}
        onLostPointerCapture={() => (drag.current = null)}
      >
        <GripHorizontal size={20} />
        {title}
        <button aria-label="ปิดเครื่องมือ" onClick={close}>
          <X size={18} />
        </button>
      </div>
      {children}
    </div>
  )
}
const keys = [
  'C',
  'CE',
  '√',
  '%',
  '7',
  '8',
  '9',
  '÷',
  '4',
  '5',
  '6',
  '×',
  '1',
  '2',
  '3',
  '−',
  '0',
  '.',
  '=',
  '+',
]
const keyMap: Record<string, string> = {
  '-': '−',
  '*': '×',
  '/': '÷',
  Enter: '=',
  Delete: 'CE',
  c: 'C',
  Backspace: 'Backspace',
}
export function Tools() {
  const [tool, setTool] = useState<Tool | null>(null)
  const [notes, setNotes] = useState('')
  const [calc, press] = useState(clearCalc)
  const action = (key: string) => press((c) => calculate(c, key))
  const toggle = (next: Tool) => setTool(tool === next ? null : next)
  useEffect(() => {
    if (!tool) return
    function keyboard(e: KeyboardEvent) {
      if (e.ctrlKey || e.altKey || e.metaKey) return
      if (e.key === 'Escape') {
        setTool(null)
        e.preventDefault()
        return
      }
      if (tool !== 'calc') return
      const key = keyMap[e.key] || e.key
      if (keys.includes(key) || key === 'Backspace') {
        e.preventDefault()
        action(key)
      }
    }
    window.addEventListener('keydown', keyboard)
    return () => window.removeEventListener('keydown', keyboard)
  }, [tool])
  return (
    <aside className="toolbox" data-open={tool || undefined}>
      {tool === 'calc' && (
        <Popup tool={tool} title="เครื่องคิดเลข" close={() => setTool(null)}>
          <div className="calculator">
            <div className="display">
              <small>
                {calc.operator && calc.left} {calc.operator}
              </small>
              <output>{calc.display}</output>
              <button aria-label="ลบตัวเลข" onClick={() => action('Backspace')}>
                <Delete size={19} />
              </button>
            </div>
            <div className="buttons">
              {keys.map((k) => (
                <button key={k} onClick={() => action(k)}>
                  {k}
                </button>
              ))}
            </div>
            <small>ปิดเครื่องคิดเลขเพื่อใช้ปุ่ม 1–4 ตอบโจทย์</small>
          </div>
        </Popup>
      )}
      {tool === 'pad' && (
        <Popup tool={tool} title="กระดาษทด" close={() => setTool(null)}>
          <textarea
            aria-label="กระดาษทด"
            placeholder="พิมพ์ตัวเลขหรือวิธีคิด…"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
          <div className="pad-bottom">
            <small>ล้างอัตโนมัติเมื่อขึ้นข้อใหม่</small>
            <button onClick={() => setNotes('')}>
              <Trash2 size={15} /> ล้าง
            </button>
          </div>
        </Popup>
      )}
      <div className="tools">
        <button
          title="เครื่องคิดเลข"
          aria-label="เครื่องคิดเลข"
          aria-expanded={tool === 'calc'}
          onClick={() => toggle('calc')}
        >
          <Calculator />
        </button>
        <button
          title="กระดาษทด"
          aria-label="กระดาษทด"
          aria-expanded={tool === 'pad'}
          onClick={() => toggle('pad')}
        >
          <NotebookPen />
        </button>
      </div>
    </aside>
  )
}
