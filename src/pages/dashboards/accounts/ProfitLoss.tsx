import { useState } from 'react'
import { useCure } from '../../../context/CureContext'
import { tk } from '../../../components/ui'
import { isoOf, netOf } from '../../../billing'
import { today } from '../../../utils'

export default function ProfitLoss() {
  const { db } = useCure()
  const [month, setMonth] = useState(today().slice(0, 7))
  const income: Record<string, number> = {
    Consultation: 0,
    Lab: 0,
    Admission: 0,
    'Other hospital charges': 0,
    Pharmacy: 0,
    'Insurer and company claims': 0
  }
  const spent: Record<string, number> = {}
  const kind = (title = '') =>
    ['Consultation', 'Lab', 'Admission'].find(k => title.startsWith(k)) ?? 'Other hospital charges'
  const within = (date: string) => date.startsWith(month)
  // money counts in the month it was received; unused deposits are not income yet
  for (const p of db.payments)
    if (p.kind !== 'ADVANCE' && p.invoiceId && within(p.date))
      income[kind(db.invoices.find(i => i.id === p.invoiceId)?.title)] +=
        p.kind === 'REFUND' ? -p.amount : p.amount
  for (const i of db.invoices) {
    if (i.paid && within(isoOf(i.date)) && !db.payments.some(p => p.invoiceId === i.id))
      income[kind(i.title)] += netOf(i)
    if (i.claim?.status === 'SETTLED' && within(isoOf(i.date)))
      income['Insurer and company claims'] += i.claim.covered
  }
  for (const o of db.orders) if (o.status === 'DELIVERED' && within(isoOf(o.date))) income.Pharmacy += o.total
  for (const s of db.sales) if (within(s.date.slice(0, 10))) income.Pharmacy += s.total
  for (const e of db.expenses) if (within(e.date)) spent[e.category] = (spent[e.category] ?? 0) + e.amount
  const total = (r: Record<string, number>) => Object.values(r).reduce((s, v) => s + v, 0)
  const profit = total(income) - total(spent)
  const block = (title: string, r: Record<string, number>) => (
    <section>
      <h2 className="mt-3 font-bold">{title}</h2>
      {Object.entries(r).map(([k, v]) => (
        <p key={k} className="flex justify-between border-t py-1">
          <span>{k}</span>
          <span>{tk(v)}</span>
        </p>
      ))}
      <p className="flex justify-between border-t-2 py-1 font-extrabold">
        <span>Total</span>
        <span>{tk(total(r))}</span>
      </p>
    </section>
  )
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold print:hidden">Profit and loss</h1>
      <input
        type="month"
        aria-label="Month"
        className="field !w-48 print:hidden"
        value={month}
        onChange={e => e.target.value && setMonth(e.target.value)}
      />
      <div id="slip" className="panel text-sm">
        <h2 className="text-lg font-extrabold">CureBD, {month}</h2>
        <div className="grid items-start gap-x-10 md:grid-cols-2">
          {block('Income', income)}
          {block('Expenses, including unpaid bills', spent)}
        </div>
        <p
          className={`mt-4 flex justify-between text-xl font-extrabold ${profit < 0 ? 'text-red-600' : 'text-green-800'}`}
        >
          <span>Net {profit < 0 ? 'loss' : 'profit'}</span>
          <span>{tk(Math.abs(profit))}</span>
        </p>
      </div>
      <button className="btn print:hidden" onClick={() => window.print()}>
        Print statement
      </button>
    </div>
  )
}
