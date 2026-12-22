import { PROGRAM, MONTH_STARTS, STOPS, REFLECTIONS, END_REFLECTION_LEAD_DAYS } from './content.js'

// Dates are plain 'YYYY-MM-DD' strings in the member's local time zone.
const pad = (n) => String(n).padStart(2, '0')
export const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const fromISO = (s) => {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}
export const addDays = (s, n) => {
  const d = fromISO(s)
  d.setDate(d.getDate() + n)
  return toISO(d)
}
export const diffDays = (a, b) => Math.round((fromISO(a) - fromISO(b)) / 86400000)

// `?today=2027-01-17` previews the app as of another date (for testing and demos).
// `?test` turns on tester mode at today's date (or the program's first day).
// Before doors open, the app is in beta testing: tester mode is always on.
export const inBeta = () => toISO(new Date()) < PROGRAM.doorsOpen

export function today() {
  const params = new URLSearchParams(window.location.search)
  // During the beta (before enrollment opens) everyone is a tester, however
  // they arrive. Tester mode starts on Part 1's first day.
  if ((params.has('test') || inBeta()) && !sessionStorage.getItem('refresh-today')) {
    const real = toISO(new Date())
    sessionStorage.setItem('refresh-today', real < PROGRAM.part1 ? PROGRAM.part1 : real)
  }
  const q = params.get('today')
  if (q && /^\d{4}-\d{2}-\d{2}$/.test(q)) {
    sessionStorage.setItem('refresh-today', q)
    return q
  }
  if (q === 'now') sessionStorage.removeItem('refresh-today')
  return sessionStorage.getItem('refresh-today') || toISO(new Date())
}

export const fmtLong = (s) =>
  fromISO(s).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
export const fmtShort = (s) => fromISO(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
export const fmtDow = (s) => fromISO(s).toLocaleDateString('en-US', { weekday: 'short' })

export const programDay = (t) => diffDays(t, PROGRAM.welcomeWeek) + 1

// 0 before Part 1 starts, then 1–4.
export function currentMonth(t) {
  let m = 0
  MONTH_STARTS.forEach((s, i) => {
    if (t >= s) m = i + 1
  })
  return m
}

export const monthRange = (m) => [MONTH_STARTS[m - 1], addDays(MONTH_STARTS[m] || PROGRAM.end, -1)]

// Part 1 journal day number (1–10) for a date, or null.
export function part1Day(t) {
  const n = diffDays(t, PROGRAM.part1) + 1
  return n >= 1 && n <= 10 ? n : null
}
export const part1Date = (n) => addDays(PROGRAM.part1, n - 1)

export const part1Open = (t) => t >= PROGRAM.part1
export const part2Open = (t) => t >= PROGRAM.part2
export const blueprintOpen = (t) => t >= addDays(PROGRAM.part2, 7)

export function reflectionOpensOn(r) {
  if (r.when === 'start') return MONTH_STARTS[r.month - 1]
  const next = MONTH_STARTS[r.month] || PROGRAM.end
  return addDays(next, -END_REFLECTION_LEAD_DAYS)
}
export const openReflections = (t) => REFLECTIONS.filter((r) => t >= reflectionOpensOn(r))

export function currentStop(t) {
  let i = 0
  STOPS.forEach((s, k) => {
    if (t >= s.date) i = k
  })
  return i
}

// `food`: false for tracks without the Part 1–3 food work, which are
// described by habit month instead.
export function phaseLabel(t, food = true) {
  if (t < PROGRAM.welcomeWeek) return 'Before the program starts'
  if (t < PROGRAM.part1) return 'Program begins: meet your team'
  if (t >= PROGRAM.end) return 'Graduated!'
  if (!food) return `Month ${currentMonth(t)} habits`
  const p1 = part1Day(t)
  if (p1) return `Part 1 · Day ${p1} of 10`
  if (t < PROGRAM.month2) return 'Part 2'
  return `Part 3 · Month ${currentMonth(t)}`
}

// Week dates (Mon–Sun) containing t.
export function weekOf(t) {
  const dow = (fromISO(t).getDay() + 6) % 7
  const mon = addDays(t, -dow)
  return Array.from({ length: 7 }, (_, i) => addDays(mon, i))
}
