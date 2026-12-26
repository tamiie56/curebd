import type { Db, Notice } from '../types'
import { isLow } from '../pages/dashboards/pharmacy-admin/stock'

/** Compares two states and returns the notifications that the change calls for. */
export function notices(a: Db, b: Db): Notice[] {
  const out: Notice[] = []
  const send = (text: string, ...to: string[]) =>
    to.forEach(t =>
      out.push({ id: `${Date.now()}-${Math.random()}`, to: t, text, at: new Date().toISOString(), read: [] })
    )
  const added = <T extends { id: string }>(x: T[], y: T[]) => y.filter(n => !x.some(o => o.id === n.id))
  const name = (id: string) => b.patients.find(p => p.id === id)?.name ?? 'A patient'
  added(a.appointments, b.appointments).forEach(p =>
    send(
      `${p.name ?? name(p.patientId)} booked a ${p.mode === 'video' ? 'video' : 'chamber'} visit on ${p.date}, ${p.time}`,
      p.doctorId,
      'RECEPTIONIST'
    )
  )
  added(a.prescriptions, b.prescriptions).forEach(p => send('Your new prescription is ready', p.patientId))
  b.labTests.forEach(t => {
    if (t.status === 'Ready' && a.labTests.find(x => x.id === t.id)?.status === 'Pending')
      send(`Lab report ready: ${t.test}`, t.patientId)
  })
  added(a.labTests, b.labTests).forEach(t =>
    send(`New lab request: ${t.test}, ${name(t.patientId)}`, 'STAFF')
  )
  b.medicines.forEach(m => {
    const o = a.medicines.find(x => x.id === m.id)
    if (o && !isLow(o) && isLow(m)) send(`Low stock: ${m.name}, ${m.stock} left`, 'PHARMACIST')
  })
  added(a.ambulance, b.ambulance).forEach(r =>
    send(`Ambulance call from ${r.caller}, ${r.pickup}`, 'STAFF', 'ADMIN')
  )
  added(a.bloodRequests, b.bloodRequests).forEach(r =>
    send(`Blood request: ${r.units} × ${r.group} for ${r.patientName}`, 'STAFF', 'ADMIN')
  )
  added(a.leaves, b.leaves).forEach(l =>
    send(`${b.users.find(u => u.id === l.userId)?.name} applied for leave from ${l.from}`, 'ADMIN')
  )
  b.leaves.forEach(l => {
    if (l.status !== 'Pending' && a.leaves.find(x => x.id === l.id)?.status === 'Pending')
      send(`Your leave from ${l.from} was ${l.status.toLowerCase()}`, l.userId)
  })
  b.beds.forEach(bed => {
    const old = a.beds.find(x => x.id === bed.id)?.status
    if (bed.status === 'Dirty' && old !== 'Dirty')
      send(`${bed.id} is vacated and needs cleaning`, 'HOUSEKEEPING')
    if (bed.status === 'Available' && (old === 'Dirty' || old === 'Cleaning'))
      send(`${bed.id} is clean and ready`, 'RECEPTIONIST')
  })
  added(a.transports, b.transports).forEach(t =>
    send(`${t.urgent ? 'URGENT: ' : ''}${t.kind} for ${t.patient}, ${t.from} to ${t.to}`, 'HOUSEKEEPING')
  )
  added(a.approvals, b.approvals).forEach(r =>
    send(
      `${r.type === 'REFUND' ? 'Refund' : 'Discount'} of ৳${r.amount} for ${name(r.patientId)} needs approval`,
      'ADMIN'
    )
  )
  b.approvals.forEach(r => {
    if (
      (r.status === 'APPROVED' || r.status === 'REJECTED') &&
      a.approvals.find(x => x.id === r.id)?.status === 'PENDING'
    )
      send(
        `${r.type === 'REFUND' ? 'Refund' : 'Discount'} of ৳${r.amount} for ${name(r.patientId)} was ${r.status.toLowerCase()}`,
        'ACCOUNTANT'
      )
  })
  b.admissions.forEach(x => {
    if (x.discharged && a.admissions.find(o => o.id === x.id && !o.discharged))
      send(`${name(x.patientId)} discharged from ${x.unit}: final bill is ready`, 'ACCOUNTANT')
  })
  return out
}
