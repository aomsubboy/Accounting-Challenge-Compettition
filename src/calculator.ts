export type Calculator = {
  display: string
  left: number | null
  operator: string
  replace: boolean
  awaitingOperand: boolean
}
export const clearCalc = (): Calculator => ({
  display: '0',
  left: null,
  operator: '',
  replace: false,
  awaitingOperand: false,
})
const format = (value: number) => (Number.isFinite(value) ? String(Number(value.toPrecision(12))) : 'Error')
export function calculate(state: Calculator, key: string): Calculator {
  if (key === 'C') return clearCalc()
  if (state.display === 'Error') state = clearCalc()
  const { display, left, operator, replace } = state
  const right = Number(display)
  if (key === 'CE') return { ...state, display: '0', replace: false, awaitingOperand: false }
  if (key === 'Backspace')
    return {
      ...state,
      display: replace || display.includes('e') ? '0' : display.slice(0, -1).replace(/^-$|^$/, '0'),
      replace: false,
      awaitingOperand: false,
    }
  if (/^[0-9.]$/.test(key)) {
    const start = replace ? '0' : display
    if ((key === '.' && start.includes('.')) || start.length >= 14) return state
    return {
      ...state,
      display: start === '0' && key !== '.' ? key : start + key,
      replace: false,
      awaitingOperand: false,
    }
  }
  if (key === '√' || key === '%') {
    const base = left !== null && (operator === '+' || operator === '−') ? left : 1
    return {
      ...state,
      display: format(key === '√' ? Math.sqrt(right) : (base * right) / 100),
      replace: true,
      awaitingOperand: false,
    }
  }
  if (!['+', '−', '×', '÷', '='].includes(key)) return state
  if (state.awaitingOperand && key !== '=') return { ...state, operator: key }
  let result = right
  if (left !== null) {
    if (operator === '+') result = left + right
    if (operator === '−') result = left - right
    if (operator === '×') result = left * right
    if (operator === '÷') result = left / right
  }
  return {
    display: format(result),
    left: key === '=' ? null : result,
    operator: key === '=' ? '' : key,
    replace: true,
    awaitingOperand: key !== '=',
  }
}
