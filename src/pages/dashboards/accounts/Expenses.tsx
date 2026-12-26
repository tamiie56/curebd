import { useState, type FormEvent } from 'react'
import { uid, useCure } from '../../../context/CureContext'
import { tk } from '../../../components/ui'
import { openShift, PAY_METHODS } from '../../../billing'
import { formData, today } from '../../../utils'
import { OpenShift } from './shared'
import type { PayMethod } from '../../../types'

const CATEGORIES = [
  'Electricity',
  'Generator fuel',
  'Surgical supplies',
  'Vendor bill',
  'Maintenance',
  'Salary',
  'Laundry',
  'Waste disposal',
  'Other'
]
export default function Expenses() {
  const { db, update } = useCure()
  const [status, setStatus] = useState<'PAID' | 'DUE'>('PAID')
  const [method, setMethod] = useState<PayMethod>('Cash')
  const [error, setError] = useState('')
  const open = openShift(db)
  // cash leaves the drawer, so it is counted against the open shift
  const needsShift = () => {
    if (open) return false
    setError('Open the cash register before paying in cash.')
    return true
  }
  const add = (e: FormEvent<HTMLFormElement>) => {
    const f = formData(e),
      form = e.currentTarget,
      paid = status === 'PAID'
    if (paid && method === 'Cash' && needsShift()) return
    update(
      d => ({
        expenses: [
          {
            id: 'EX-' + uid().slice(-5).toUpperCase(),
            date: f.date,
            category: f.category,
            vendor: f.vendor,
            note: f.note || undefined,
            amount: +f.amount,
            status,
            method: paid ? method : undefined,
            shiftId: paid && method === 'Cash' ? openShift(d)?.id : undefined
          },
          ...d.expenses
        ]
      }),
      `Expense ${tk(+f.amount)}: ${f.category}`
    )
    setError('')
    form.reset()
  }
  const payDue = (e: FormEvent<HTMLFormElement>, id: string) => {
    const m = formData(e).method as PayMethod
    if (m === 'Cash' && needsShift()) return
    update(
      d => ({
        expenses: d.expenses.map(x =>
          x.id === id && x.status === 'DUE'
            ? {
                ...x,
                status: 'PAID' as const,
                method: m,
                shiftId: m === 'Cash' ? openShift(d)?.id : undefined
              }
            : x
        )
      }),
      'Vendor bill paid'
    )
    setError('')
  }
  const due = db.expenses.filter(e => e.status === 'DUE').reduce((s, e) => s + e.amount, 0)
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold">Hospital expenses</h1>
      <OpenShift />
      <form onSubmit={add} className="panel grid gap-2 sm:grid-cols-4">
        <select name="category" aria-label="Category" className="field">
          {CATEGORIES.map(c => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <input required name="vendor" aria-label="Paid to" placeholder="Vendor or payee" className="field" />
        <input
          required
          name="amount"
          type="number"
          min={1}
          aria-label="Amount"
          placeholder="Amount ৳"
          className="field"
        />
        <input
          required
          name="date"
          type="date"
          max={today()}
          defaultValue={today()}
          aria-label="Bill date"
          className="field"
        />
        <input
          name="note"
          aria-label="Note"
          placeholder="Bill number or note"
          className="field sm:col-span-2"
        />
        <select
          aria-label="Payment status"
          className="field"
          value={status}
          onChange={e => setStatus(e.target.value as 'PAID')}
        >
          <option value="PAID">Paid now</option>
          <option value="DUE">Pay later</option>
        </select>
        <select
          aria-label="Paid by"
          className="field disabled:opacity-40"
          disabled={status === 'DUE'}
          value={method}
          onChange={e => setMethod(e.target.value as PayMethod)}
        >
          {PAY_METHODS.map(m => (
            <option key={m}>{m}</option>
          ))}
        </select>
        {error && (
          <p role="alert" className="text-sm text-red-600 sm:col-span-4">
            {error}
          </p>
        )}
        <button className="btn sm:col-span-4">Record expense</button>
      </form>
      <p className="panel">
        Unpaid vendor bills: <b>{tk(due)}</b>
      </p>
      <ul className="panel divide-y">
        {db.expenses.map(e => (
          <li key={e.id} className="flex flex-wrap items-center justify-between gap-3 py-2 text-sm">
            <span>
              <b>{e.category}</b>, {e.vendor}
              <span className="block text-slate-500">
                {e.date}
                {e.note && `, ${e.note}`}
              </span>
            </span>
            <span className="flex flex-wrap items-center gap-3">
              <b>{tk(e.amount)}</b>
              {e.status === 'PAID' ? (
                <span>Paid by {e.method}</span>
              ) : (
                <form onSubmit={ev => payDue(ev, e.id)} className="flex gap-2">
                  <select name="method" aria-label={`Pay ${e.vendor} by`} className="field !w-28">
                    {PAY_METHODS.map(m => (
                      <option key={m}>{m}</option>
                    ))}
                  </select>
                  <button className="btn">Pay</button>
                </form>
              )}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
