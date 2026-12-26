import type { Doctor, Appointment, BloodBatch, BloodGroup, Surgery, Cover, Db } from './types'
export const coverFor = (d: Db, patientId: string) =>
  d.admissions.find(a => a.patientId === patientId && !a.discharged)?.cover ??
  d.patients.find(p => p.id === patientId)?.cover
/** Splits a charge into what the patient pays and what the insurer or company is claimed for. */
export function applyCover(amount: number, cover?: Cover) {
  const covered = cover ? Math.round((amount * cover.discount) / 100) : 0
  return {
    amount: amount - covered,
    paid: amount === covered,
    claim: cover && covered ? { ...cover, covered, status: 'PENDING' as const } : undefined
  }
}
const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const today = () => iso(new Date())
export const addDays = (date: string, n: number) => {
  const d = new Date(date + 'T00:00')
  d.setDate(d.getDate() + n)
  return iso(d)
}

export const BLOOD_GROUPS: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
export const LOW_STOCK = 3 // fewer usable units than this raises an alert
export const SHELF_DAYS = 35 // whole blood in CPDA-1
export const DONOR_GAP_DAYS = 90
export const usableUnits = (stock: BloodBatch[], group: BloodGroup) =>
  stock.filter(b => b.group === group && b.expiry >= today()).reduce((s, b) => s + b.units, 0)

export const OT_ROOMS = ['OT 1', 'OT 2', 'OT 3']
export const PRE_OP = [
  'Consent form signed',
  'Fasting confirmed',
  'Allergies reviewed',
  'Anaesthesia assessment done',
  'Blood arranged or not needed',
  'Surgical site marked'
]
const minutesOf = (time: string) => {
  const [h, m] = time.split(':').map(Number)
  return h * 60 + m
}
/** Why this surgery cannot take its slot, or null when the slot is free. */
export function otClash(s: Surgery, all: Surgery[]): string | null {
  const start = minutesOf(s.time),
    end = start + s.minutes
  for (const o of all) {
    if (o.id === s.id || o.date !== s.date || (o.status !== 'SCHEDULED' && o.status !== 'IN_PROGRESS'))
      continue
    if (start >= minutesOf(o.time) + o.minutes || minutesOf(o.time) >= end) continue
    const who =
      o.room === s.room
        ? s.room
        : o.surgeonId === s.surgeonId
          ? 'The surgeon'
          : o.anesthetist.toLowerCase() === s.anesthetist.toLowerCase()
            ? 'The anaesthetist'
            : o.patientId === s.patientId
              ? 'The patient'
              : null
    if (who) return `${who} is already booked at ${o.time} for ${o.procedure}.`
  }
  return null
}
export const nextToken = (all: Appointment[], doctorId: string, date: string) =>
  Math.max(0, ...all.filter(a => a.doctorId === doctorId && a.date === date).map(a => a.token ?? 0)) + 1
const ROOMS: Record<string, string> = {
  d1: '301',
  d2: '204',
  d3: '205',
  d4: '102',
  d5: '302',
  d6: '103',
  d7: '104'
}
export const roomOf = (d: Doctor) => d.room ?? ROOMS[d.id] ?? ''
export const roomLabel = (d: Doctor) =>
  roomOf(d) ? `Room ${roomOf(d)}, floor ${roomOf(d)[0]}` : 'Room not set'
export const BED_RATE = { Ward: 800, Cabin: 3000, ICU: 9000 }
export const stayDays = (since: string) =>
  Math.max(1, Math.ceil((Date.parse(today()) - Date.parse(since)) / 864e5))
export const timeOf = (at: string) =>
  new Date(at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
export const dateTimeOf = (at: string) =>
  new Date(at).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
export function slots(doc: Doctor, date: string, taken: Appointment[]) {
  if (!date || date < today() || !doc.days.includes(new Date(date + 'T00:00').getDay())) return []
  const now = new Date(),
    min = date === today() ? now.getHours() * 60 + now.getMinutes() : -1
  const out: string[] = []
  for (let m = doc.from * 60; m < doc.to * 60; m += 30) {
    const t = `${Math.floor(m / 60) % 12 || 12}:${String(m % 60).padStart(2, '0')} ${m < 720 ? 'AM' : 'PM'}`
    if (
      m > min &&
      !taken.some(a => a.status !== 'Cancelled' && a.doctorId === doc.id && a.date === date && a.time === t)
    )
      out.push(t)
  }
  return out
}
export function nextSlot(doc: Doctor, taken: Appointment[]) {
  const d = new Date()
  for (let i = 0; i < 14; i++, d.setDate(d.getDate() + 1)) {
    const t = slots(doc, iso(d), taken)[0]
    if (t)
      return `${d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}, ${t}`
  }
  return 'Fully booked'
}
export function printCard(e: { currentTarget: Element }) {
  const el = e.currentTarget.closest('article')!
  el.id = 'slip'
  window.addEventListener('afterprint', () => el.removeAttribute('id'), { once: true })
  window.print()
}
/** Reads a submitted form's fields; the form is left filled so a rejected entry can be fixed. */
export function formData(e: { preventDefault(): void; currentTarget: HTMLFormElement }) {
  e.preventDefault()
  return Object.fromEntries(
    [...new FormData(e.currentTarget)].map(([k, v]) => [k, String(v).trim()])
  ) as Record<string, string>
}
