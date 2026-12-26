import { uid } from './context/CureContext'
import type { Appointment, Db } from './types'
import { applyCover, coverFor, nextToken, today } from './utils'

export const canCheckIn = (a: Appointment) =>
  a.date === today() && (a.status === 'Pending' || a.status === 'Confirmed')

/** Marks today's appointment as arrived and raises the consultation fee for the cashier. */
export function checkIn(d: Db, id: string): Partial<Db> {
  const a = d.appointments.find(x => x.id === id)
  if (!a || !canCheckIn(a)) return {}
  const fee = d.doctors.find(x => x.id === a.doctorId)?.fee ?? 0
  return {
    appointments: d.appointments.map(x =>
      x.id === id
        ? {
            ...x,
            token: a.token ?? nextToken(d.appointments, a.doctorId, a.date),
            status: 'Checked-in' as const
          }
        : x
    ),
    invoices: [
      {
        id: 'INV-' + uid().slice(-6).toUpperCase(),
        patientId: a.patientId,
        apptId: id,
        title: 'Consultation fee',
        ...applyCover(fee, coverFor(d, a.patientId)),
        date: new Date().toLocaleDateString('en-GB')
      },
      ...d.invoices
    ]
  }
}
/** Cancels, dropping the consultation fee if nothing was paid towards it. */
export function cancel(d: Db, id: string): Partial<Db> {
  return {
    appointments: d.appointments.map(x => (x.id === id ? { ...x, status: 'Cancelled' as const } : x)),
    invoices: d.invoices.filter(i => i.apptId !== id || d.payments.some(p => p.invoiceId === i.id))
  }
}
