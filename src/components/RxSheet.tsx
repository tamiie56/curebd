import QrBadge from './QrBadge'
import type { MouseEvent } from 'react'
import { useCure } from '../context/CureContext'
import type { Prescription } from '../types'
export default function RxSheet({ rx }: { rx: Prescription }) {
  const { db, update } = useCure()
  const doc = db.doctors.find(d => d.id === rx.doctorId)
  const pat = db.patients.find(p => p.id === rx.patientId)
  const sent = db.orders.some(o => o.note?.startsWith(rx.id))
  const print = (e: MouseEvent) => {
    const el = e.currentTarget.closest('article')!
    el.id = 'slip'
    window.addEventListener('afterprint', () => el.removeAttribute('id'), { once: true })
    window.print()
  }
  const send = () =>
    update(
      d => ({
        orders: [
          {
            id: 'ORD-' + Date.now().toString(36).slice(-6).toUpperCase(),
            patientId: rx.patientId,
            items: [],
            total: 0,
            status: 'PENDING',
            name: pat?.name ?? 'Patient',
            phone: pat?.phone ?? 'Phone not on file',
            address: 'To be confirmed with patient',
            payment: 'Cash on Delivery',
            date: new Date().toLocaleDateString('en-GB'),
            note: `${rx.id}: ${rx.medicines}`
          },
          ...d.orders
        ]
      }),
      'Prescription sent to pharmacy'
    )
  return (
    <article className="panel space-y-3">
      <header className="flex justify-between gap-3 border-b-2 border-primary pb-2">
        <div>
          <p className="font-extrabold">{doc?.name}</p>
          <p className="text-sm">
            {doc?.degree}, {doc?.specialty}
          </p>
          {doc?.bmdcNo && <p className="text-sm">BMDC Reg. No. {doc.bmdcNo}</p>}
        </div>
        <div className="text-right text-sm">
          <p className="font-extrabold">CureBD</p>
          {rx.date}
        </div>
      </header>
      <p className="text-sm">
        Patient: <b>{pat?.name}</b>
        {pat?.regNo && ` (${pat.regNo})`}
        {pat?.age ? `, ${pat.age} years` : ''}
      </p>
      <p className="text-2xl font-extrabold text-primary">℞</p>
      {rx.items ? (
        <ol className="list-decimal pl-5">
          {rx.items.map((i, n) => (
            <li key={n}>
              <b>{i.name}</b> {i.dose}, {i.meal.toLowerCase()}, {i.days} days
            </li>
          ))}
        </ol>
      ) : (
        <p>{rx.medicines}</p>
      )}
      {!!rx.tests?.length && <p className="text-sm">Tests: {rx.tests.join(', ')}</p>}
      <p className="text-sm">Advice: {rx.advice || '-'}</p>
      <QrBadge text={`CureBD prescription ${rx.id} | ${rx.date} | BMDC ${doc?.bmdcNo ?? '-'}`} />
      <div className="flex gap-3 print:hidden">
        <button className="btn" onClick={print}>
          Print
        </button>
        <button className="btn !bg-accent !text-ink disabled:opacity-50" disabled={sent} onClick={send}>
          {sent ? 'Sent to pharmacy' : 'Send to Pharmacy'}
        </button>
      </div>
    </article>
  )
}
