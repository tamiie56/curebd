import type { Db } from './types'
import { collected } from './billing'

export function download(name: string, text: string, type: string) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([text], { type }))
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
export function toCsv(rows: object[]) {
  if (!rows.length) return ''
  const keys = [...new Set(rows.flatMap(r => Object.keys(r)))]
  const cell = (v: unknown) => {
    let s = v == null ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v)
    if (typeof v === 'string' && /^[=+\-@]/.test(s)) s = "'" + s // stop spreadsheet formula injection
    return `"${s.replace(/"/g, '""')}"`
  }
  return (
    '\ufeff' +
    [keys.map(cell), ...rows.map(r => keys.map(k => cell((r as Record<string, unknown>)[k])))]
      .map(r => r.join(','))
      .join('\r\n')
  )
}
export function datasets(db: Db): Record<'patients' | 'inventory' | 'appointments' | 'financial', object[]> {
  const who = (id: string) => db.patients.find(p => p.id === id)?.name ?? 'Guest'
  return {
    patients: db.patients.map(({ family, cover, ...p }) => ({
      ...p,
      partner: cover?.partner,
      policyId: cover?.policyId,
      discount: cover?.discount,
      family: family?.map(f => `${f.name} (${f.relation})`).join('; ')
    })),
    inventory: db.medicines,
    appointments: db.appointments.map(a => ({
      ...a,
      patient: a.name ?? who(a.patientId),
      doctor: db.doctors.find(d => d.id === a.doctorId)?.name
    })),
    financial: [
      ...db.invoices.map(i => ({
        id: i.id,
        date: i.date,
        customer: who(i.patientId),
        title: i.title,
        amount: i.amount,
        discount: i.discount,
        collected: collected(db, i),
        paid: i.paid,
        partner: i.claim?.partner,
        policyId: i.claim?.policyId,
        covered: i.claim?.covered,
        claimStatus: i.claim?.status
      })),
      ...db.orders
        .filter(o => o.total && o.status !== 'CANCELLED')
        .map(o => ({
          id: o.id,
          date: o.date,
          customer: o.name,
          title: 'Pharmacy order',
          amount: o.total,
          paid: o.status === 'DELIVERED'
        })),
      ...db.sales.map(s => ({
        id: s.id,
        date: new Date(s.date).toLocaleDateString('en-GB'),
        customer: 'Walk-in customer',
        title: 'Pharmacy counter sale',
        amount: s.total,
        paid: true
      }))
    ]
  }
}
