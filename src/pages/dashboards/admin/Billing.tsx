import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useCure } from '../../../context/CureContext'
import { tk } from '../../../components/ui'
import CoverForm from '../../../components/CoverForm'
import ExportButtons from '../../../components/ExportButtons'
import { collect, dueOf } from '../../../billing'
import { applyCover, coverFor } from '../../../utils'
import type { Claim } from '../../../types'

export default function Billing() {
  const { db, user, update } = useCure()
  const { state, key } = useLocation()
  const [open, setOpen] = useState('')
  useEffect(() => setOpen(state?.open ?? ''), [key])
  const name = (id: string) => db.patients.find(p => p.id === id)?.name ?? 'Guest'
  const all = [
    ...db.invoices.map(i => ({ ...i, who: name(i.patientId), hospital: true })),
    ...db.orders
      .filter(o => o.total && o.status !== 'CANCELLED')
      .map(o => ({
        id: o.id,
        patientId: o.patientId,
        who: o.name,
        title: 'Pharmacy order',
        amount: o.total,
        paid: o.status === 'DELIVERED',
        date: o.date,
        claim: undefined,
        hospital: false
      })),
    ...db.sales.map(s => ({
      id: s.id,
      patientId: '',
      who: 'Walk-in customer',
      title: 'Pharmacy counter sale',
      amount: s.total,
      paid: true,
      date: new Date(s.date).toLocaleDateString('en-GB'),
      claim: undefined,
      hospital: false
    }))
  ]
  const r = all.find(i => i.id === open)
  if (r) {
    const gross = r.amount + (r.claim?.covered ?? 0)
    const line = (k: string, v: string) => (
      <p className="flex justify-between gap-4 border-t py-2">
        <span>{k}</span>
        <b>{v}</b>
      </p>
    )
    return (
      <div className="max-w-2xl">
        <div id="slip" className="panel space-y-4">
          <header className="flex justify-between gap-4 border-b-2 border-primary pb-3">
            <div>
              <h1 className="text-2xl font-extrabold">CureBD</h1>
              <p className="text-sm">Dhanmondi, Dhaka</p>
            </div>
            <div className="text-right text-sm">
              <p className="text-lg font-extrabold">Invoice</p>
              {r.id}
              <br />
              {r.date ?? '-'}
            </div>
          </header>
          <p>
            Billed to <b>{r.who}</b>
          </p>
          <div>
            {line(r.title, tk(gross))}
            {r.claim &&
              line(
                `${r.claim.partner}, policy ${r.claim.policyId} (${r.claim.discount}%)`,
                '− ' + tk(r.claim.covered)
              )}
            {line('Patient payable', tk(r.amount))}
            {line('Status', r.paid ? 'Paid' : 'Payment due')}
            {r.hospital && !r.paid && line('Still due', tk(dueOf(db, db.invoices.find(x => x.id === r.id)!)))}
            {r.claim && line('Claim', r.claim.status)}
          </div>
        </div>
        <div className="mt-3 flex gap-3 print:hidden">
          <button className="btn" onClick={() => window.print()}>
            Print invoice
          </button>
          <button onClick={() => setOpen('')}>Back</button>
        </div>
      </div>
    )
  }
  const patch = (id: string, change: object, msg: string) =>
    update(d => ({ invoices: d.invoices.map(x => (x.id === id ? { ...x, ...change } : x)) }), msg)
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold">Invoices</h1>
      <ExportButtons set="financial" />
      <CoverForm />
      <ul className="panel divide-y">
        {all.map(i => {
          const inv = db.invoices.find(x => x.id === i.id),
            due = inv ? dueOf(db, inv) : 0
          // cover can only be added before any money or discount is on the bill
          const cover =
            inv && !i.paid && !i.claim && !inv.discount && due === inv.amount
              ? coverFor(db, i.patientId)
              : undefined
          return (
            <li key={i.id} className="flex flex-wrap justify-between gap-3 py-3">
              <span>
                <b>{i.id}</b> {i.who}, {i.title}
                {i.claim && (
                  <span className="block text-sm">
                    {i.claim.partner} covers {tk(i.claim.covered)}
                  </span>
                )}
              </span>
              <span className="flex flex-wrap items-center gap-3">
                <b>{tk(i.amount)}</b>
                {i.paid ? (
                  <span>Paid</span>
                ) : i.hospital ? (
                  <button
                    className="text-primary"
                    onClick={() =>
                      update(
                        d => collect(d, i.id, { Cash: { amount: due } }, user!.name),
                        `${i.id} paid in cash`
                      )
                    }
                  >
                    Receive {tk(due)} cash
                  </button>
                ) : (
                  <span>Due</span>
                )}
                {i.claim && (
                  <select
                    aria-label={`Claim status of ${i.id}`}
                    className="rounded-lg border bg-white px-2 py-1 text-sm font-bold"
                    value={i.claim.status}
                    onChange={e =>
                      patch(
                        i.id,
                        { claim: { ...i.claim!, status: e.target.value as Claim['status'] } },
                        `Claim ${i.id}: ${e.target.value}`
                      )
                    }
                  >
                    {['PENDING', 'APPROVED', 'SETTLED'].map(s => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                )}
                {cover && (
                  <button
                    className="text-primary"
                    onClick={() => patch(i.id, applyCover(i.amount, cover), `Cover applied to ${i.id}`)}
                  >
                    Apply cover
                  </button>
                )}
                <button onClick={() => setOpen(i.id)}>Invoice</button>
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
