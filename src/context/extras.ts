import { seed } from '../data/seed'
import type { Db, Sms } from '../types'
/** Gives every patient without one a permanent UHID such as CBD-2026-0001. Existing UHIDs never change. */
export function withUhid(d: Db): Db {
  const format = /^CBD-\d{4}-\d{4,}$/
  if (d.patients.every(p => format.test(p.regNo ?? ''))) return d
  let last = Math.max(0, ...d.patients.map(p => (format.test(p.regNo ?? '') ? +p.regNo!.split('-')[2] : 0)))
  return {
    ...d,
    patients: d.patients.map(p =>
      format.test(p.regNo ?? '')
        ? p
        : { ...p, regNo: `CBD-${new Date().getFullYear()}-${String(++last).padStart(4, '0')}` }
    )
  }
}
/** Adds seed records that data saved by an earlier version does not have. */
export const backfill = (d: Db): Db =>
  withUhid({
    ...d,
    medicines: [...d.medicines, ...seed.medicines.filter(s => !d.medicines.some(x => x.id === s.id))],
    beds: [...d.beds, ...seed.beds.filter(s => !d.beds.some(x => x.id === s.id))],
    doctors: d.doctors.map(x => ({ ...x, bmdcNo: x.bmdcNo ?? seed.doctors.find(s => s.id === x.id)?.bmdcNo }))
  })
/** Simulated messages for whatever changed between two states. */
export function withSms(a: Db, b: Db): Db {
  const out: Sms[] = []
  const send = (patientId: string, channel: Sms['channel'], text: string, name?: string, phone?: string) => {
    const p = b.patients.find(x => x.id === patientId)
    out.push({
      id: `sms-${Date.now()}-${out.length}-${Math.random().toString(36).slice(2, 5)}`,
      at: new Date().toLocaleString('en-GB'),
      channel,
      text,
      to: p?.name ?? name ?? 'Guest',
      phone: p?.phone ?? phone ?? 'No phone on file'
    })
  }
  if (a.appointments !== b.appointments)
    for (const x of b.appointments)
      if (!a.appointments.some(o => o.id === x.id))
        send(
          x.patientId,
          'SMS',
          `Appointment booked for ${x.date} at ${x.time}. Token ${x.token ?? '-'}.`,
          x.name,
          x.phone
        )
  if (a.labTests !== b.labTests)
    for (const x of b.labTests)
      if (x.status === 'Ready' && a.labTests.find(o => o.id === x.id)?.status === 'Pending')
        send(x.patientId, 'WhatsApp', `Your ${x.test} report is ready.`)
  if (a.orders !== b.orders)
    for (const x of b.orders)
      if (x.status === 'OUT_FOR_DELIVERY' && a.orders.find(o => o.id === x.id)?.status !== x.status)
        send(x.patientId, 'SMS', `Order ${x.id} is out for delivery.`, x.name, x.phone)
  if (a.invoices !== b.invoices)
    for (const x of b.invoices)
      if (!x.paid && !a.invoices.some(o => o.id === x.id))
        send(x.patientId, 'SMS', `Bill due: ৳${x.amount - (x.discount ?? 0)} for ${x.title}.`)
  return out.length ? { ...b, sms: [...out, ...b.sms].slice(0, 100) } : b
}
