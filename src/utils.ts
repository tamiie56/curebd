import type { Doctor, Appointment } from './types'
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const today = () => iso(new Date())
export function slots(doc: Doctor, date: string, taken: Appointment[]) {
  if (!date || date < today() || !doc.days.includes(new Date(date + 'T00:00').getDay())) return []
  const now = new Date(), min = date === today() ? now.getHours() * 60 + now.getMinutes() : -1
  const out: string[] = []
  for (let m = doc.from * 60; m < doc.to * 60; m += 30) {
    const t = `${Math.floor(m / 60) % 12 || 12}:${String(m % 60).padStart(2, '0')} ${m < 720 ? 'AM' : 'PM'}`
    if (m > min && !taken.some(a => a.status !== 'Cancelled' && a.doctorId === doc.id && a.date === date && a.time === t)) out.push(t)
  }
  return out
}
export function nextSlot(doc: Doctor, taken: Appointment[]) {
  const d = new Date()
  for (let i = 0; i < 14; i++, d.setDate(d.getDate() + 1)) {
    const t = slots(doc, iso(d), taken)[0]
    if (t) return `${d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}, ${t}`
  }
  return 'Fully booked'
}
export function printCard(e: { currentTarget: Element }) {
  const el = e.currentTarget.closest('article')!
  el.id = 'slip'
  window.addEventListener('afterprint', () => el.removeAttribute('id'), { once: true })
  window.print()
}
