import type { Doctor, Appointment, BloodBatch, BloodGroup, Surgery, Cover, Db } from './types'
export const coverFor = (d: Db, patientId: string) => d.admissions.find(a => a.patientId === patientId && !a.discharged)?.cover ?? d.patients.find(p => p.id === patientId)?.cover
/** Splits a charge into what the patient pays and what the insurer or company is claimed for. */
export function applyCover(amount: number, cover?: Cover) {
  const covered = cover ? Math.round(amount * cover.discount / 100) : 0
  return { amount: amount - covered, paid: amount === covered, claim: cover && covered ? { ...cover, covered, status: 'PENDING' as const } : undefined }
}
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const today = () => iso(new Date())
export const addDays = (date: string, n: number) => { const d = new Date(date + 'T00:00'); d.setDate(d.getDate() + n); return iso(d) }

export const BLOOD_GROUPS: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
export const LOW_STOCK = 3 // fewer usable units than this raises an alert
export const SHELF_DAYS = 35 // whole blood in CPDA-1
export const DONOR_GAP_DAYS = 90
export const usableUnits = (stock: BloodBatch[], group: BloodGroup) => stock.filter(b => b.group === group && b.expiry >= today()).reduce((s, b) => s + b.units, 0)

export const OT_ROOMS = ['OT 1', 'OT 2', 'OT 3']
export const PRE_OP = ['Consent form signed', 'Fasting confirmed', 'Allergies reviewed', 'Anaesthesia assessment done', 'Blood arranged or not needed', 'Surgical site marked']
const minutesOf = (time: string) => { const [h, m] = time.split(':').map(Number); return h * 60 + m }
/** Why this surgery cannot take its slot, or null when the slot is free. */
export function otClash(s: Surgery, all: Surgery[]): string | null {
  const start = minutesOf(s.time), end = start + s.minutes
  for (const o of all) {
    if (o.id === s.id || o.date !== s.date || (o.status !== 'SCHEDULED' && o.status !== 'IN_PROGRESS')) continue
    if (start >= minutesOf(o.time) + o.minutes || minutesOf(o.time) >= end) continue
    const who = o.room === s.room ? s.room : o.surgeonId === s.surgeonId ? 'The surgeon' : o.anesthetist.toLowerCase() === s.anesthetist.toLowerCase() ? 'The anaesthetist' : o.patientId === s.patientId ? 'The patient' : null
    if (who) return `${who} is already booked at ${o.time} for ${o.procedure}.`
  }
  return null
}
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
