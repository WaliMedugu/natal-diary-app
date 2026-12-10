/**
 * Date helpers. Every date the app stores is an ISO calendar day ("2027-05-15")
 * so that a mother in Lagos and a server in Frankfurt agree on what "today" is.
 * We never store Date objects or timestamps for calendar facts.
 */

export const DAY_MS = 86_400_000

/** Local calendar day as YYYY-MM-DD (not UTC — toISOString would shift it). */
export function toISODate(d: Date = new Date()): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/** Parse YYYY-MM-DD as a local-midnight Date. */
export function fromISODate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, (m || 1) - 1, d || 1)
}

export function today(): string {
  return toISODate(new Date())
}

export function addDays(iso: string, n: number): string {
  const d = fromISODate(iso)
  d.setDate(d.getDate() + n)
  return toISODate(d)
}

/** Whole days from a to b (b - a). DST-safe because we round. */
export function daysBetween(a: string, b: string): number {
  return Math.round((fromISODate(b).getTime() - fromISODate(a).getTime()) / DAY_MS)
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export function monthName(m: number, short = false) {
  return short ? MONTHS[m].slice(0, 3) : MONTHS[m]
}

export function weekdayName(d: number, short = false) {
  return short ? WEEKDAYS[d].slice(0, 3) : WEEKDAYS[d]
}

/** "15 May 2027" */
export function formatLong(iso: string): string {
  const d = fromISODate(iso)
  return `${d.getDate()} ${monthName(d.getMonth())} ${d.getFullYear()}`
}

/** "Thursday, 9 December" */
export function formatHeader(iso: string): string {
  const d = fromISODate(iso)
  return `${weekdayName(d.getDay())}, ${d.getDate()} ${monthName(d.getMonth())}`
}

/** { day: '11', mon: 'Dec' } for the little calendar badges. */
export function badge(iso: string) {
  const d = fromISODate(iso)
  return { day: String(d.getDate()).padStart(2, '0'), mon: monthName(d.getMonth(), true) }
}

/** "09:30" → "9:30 AM" */
export function formatTime(hhmm?: string): string {
  if (!hhmm) return 'Any time'
  const [h, m] = hhmm.split(':').map(Number)
  const suffix = h >= 12 ? 'PM' : 'AM'
  const h12 = h % 12 === 0 ? 12 : h % 12
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`
}

/** "Today · 5:30 PM", "Yesterday · 9:10 PM", "3 Dec · 1:15 PM" from an epoch ms timestamp. */
export function formatRelative(ts: number): string {
  const d = new Date(ts)
  const iso = toISODate(d)
  const diff = daysBetween(iso, today())
  const time = formatTime(`${d.getHours()}:${d.getMinutes()}`)
  if (diff === 0) return `Today, ${time}`
  if (diff === 1) return `Yesterday, ${time}`
  return `${weekdayName(d.getDay(), true)}, ${d.getDate()} ${monthName(d.getMonth(), true)} · ${time}`
}

export function timeOfDayGreeting(d: Date = new Date()): string {
  const h = d.getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

/** Monday-first 7-day strip containing `iso`. */
export function weekStrip(iso: string): string[] {
  const d = fromISODate(iso)
  const mondayOffset = (d.getDay() + 6) % 7
  const monday = addDays(iso, -mondayOffset)
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i))
}

/** Calendar grid for a month, Monday-first, padded with nulls. */
export function monthGrid(year: number, month: number): (string | null)[] {
  const first = new Date(year, month, 1)
  const lead = (first.getDay() + 6) % 7
  const days = new Date(year, month + 1, 0).getDate()
  const cells: (string | null)[] = Array(lead).fill(null)
  for (let i = 1; i <= days; i++) cells.push(toISODate(new Date(year, month, i)))
  while (cells.length % 7) cells.push(null)
  return cells
}

/** "Sunday, 28 March 2027" */
export function formatFull(iso: string): string {
  const d = fromISODate(iso)
  return `${weekdayName(d.getDay())}, ${d.getDate()} ${monthName(d.getMonth())} ${d.getFullYear()}`
}

/** "Fri, 11 Dec" */
export function formatShort(iso: string): string {
  const d = fromISODate(iso)
  return `${weekdayName(d.getDay(), true)}, ${d.getDate()} ${monthName(d.getMonth(), true)}`
}

/** "12 Nov 2026" */
export function formatMedium(iso: string): string {
  const d = fromISODate(iso)
  return `${d.getDate()} ${monthName(d.getMonth(), true)} ${d.getFullYear()}`
}

/** "Today", "Tomorrow", "In 3 days", "2 days ago" */
export function relativeDay(days: number): string {
  if (days === 0) return 'Today'
  if (days === 1) return 'Tomorrow'
  if (days === -1) return 'Yesterday'
  return days > 0 ? `In ${days} days` : `${-days} days ago`
}

/** Day of year, used to rotate daily content. */
export function dayOfYear(iso: string): number {
  const d = fromISODate(iso)
  return Math.floor((d.getTime() - new Date(d.getFullYear(), 0, 0).getTime()) / DAY_MS)
}
