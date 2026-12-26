import { useEffect, useState, type FormEvent } from 'react'
import { useLocation } from 'react-router-dom'
import { uid, useCure } from '../../../context/CureContext'
import { tk } from '../../../components/ui'
import {
  adjustAdvance,
  advanceOf,
  approvable,
  collect,
  collected,
  dueOf,
  openShift,
  PAY_METHODS,
  takeAdvance,
  type Split
} from '../../../billing'
import { BED_RATE, dateTimeOf, formData, stayDays } from '../../../utils'
import { OpenShift } from './shared'
import type { Invoice, PayMethod } from '../../../types'

/** One counter for admitted (IPD) and outdoor (OPD) patients. */
export default function Counter() {
  const { db, user, update, bill } = useCure()
  const { state } = useLocation()
  const [tab, setTab] = useState<'All' | 'IPD' | 'OPD'>('All')
  const [q, setQ] = useState('')
  const [pid, setPid] = useState<string>(state?.patient ?? '')
  useEffect(() => {
    if (state?.patient) setPid(state.patient)
  }, [state])
  const [receipt, setReceipt] = useState('')
  const admission = (id: string) => db.admissions.find(a => a.patientId === id && !a.discharged)
  const dueFor = (id: string) =>
    db.invoices.filter(i => i.patientId === id).reduce((s, i) => s + dueOf(db, i), 0)
  const term = q.trim().toLowerCase()
  const list = db.patients.filter(
    p =>
      (tab === 'All' || (tab === 'IPD') === !!admission(p.id)) &&
      (term
        ? `${p.name} ${p.phone} ${p.regNo}`.toLowerCase().includes(term)
        : admission(p.id) || dueFor(p.id) > 0 || advanceOf(db, p.id) > 0 || p.id === pid)
  )
  const p = db.patients.find(x => x.id === pid)
  const adm = p && admission(p.id)
  const invoices = db.invoices.filter(i => i.patientId === pid)
  const deposit = advanceOf(db, pid)
  const open = !!openShift(db)
  const charge = (e: FormEvent<HTMLFormElement>) => {
    const f = formData(e),
      form = e.currentTarget
    update(d => ({ invoices: bill(d, pid, f.title, +f.amount) }), `Charge added: ${f.title}`)
    form.reset()
  }
  const deposits = (e: FormEvent<HTMLFormElement>) => {
    const f = formData(e),
      form = e.currentTarget
    update(
      d => takeAdvance(d, pid, +f.amount, f.method as PayMethod, f.ref, user!.name),
      `Advance ${tk(+f.amount)} from ${p!.name}`
    )
    form.reset()
  }
  const refundAdvance = (e: FormEvent<HTMLFormElement>) => {
    const f = formData(e),
      form = e.currentTarget
    update(
      d =>
        +f.amount > approvable(d, 'REFUND', pid)
          ? {}
          : {
              approvals: [
                {
                  id: 'AP-' + uid().slice(-5).toUpperCase(),
                  type: 'REFUND' as const,
                  patientId: pid,
                  amount: +f.amount,
                  reason: f.reason,
                  by: user!.name,
                  at: new Date().toISOString(),
                  status: 'PENDING' as const
                },
                ...d.approvals
              ]
            },
      'Advance refund requested'
    )
    form.reset()
  }
  const rc = db.invoices.find(i => i.id === receipt)
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold print:hidden">Billing counter</h1>
      <OpenShift />
      {rc && <Receipt inv={rc} onClose={() => setReceipt('')} />}
      <div className="grid items-start gap-4 lg:grid-cols-[16rem_1fr] print:hidden">
        <section className="panel space-y-2 !p-3">
          <input
            aria-label="Search patient"
            placeholder="Search any patient"
            className="field"
            value={q}
            onChange={e => setQ(e.target.value)}
          />
          <div className="flex gap-1">
            {(['All', 'IPD', 'OPD'] as const).map(t => (
              <button
                key={t}
                aria-pressed={tab === t}
                onClick={() => setTab(t)}
                className={`rounded-full px-3 py-1 text-xs font-bold ${tab === t ? 'bg-ink text-white' : ''}`}
              >
                {t}
              </button>
            ))}
          </div>
          <ul className="max-h-96 overflow-y-auto">
            {list.map(x => (
              <li key={x.id}>
                <button
                  onClick={() => {
                    setPid(x.id)
                    setReceipt('')
                  }}
                  className={`flex w-full justify-between gap-2 rounded-lg px-2 py-2 text-left text-sm ${x.id === pid ? 'bg-primary/15' : ''}`}
                >
                  <span>
                    <b>{x.name}</b>
                    <span className="block text-xs text-slate-500">
                      {admission(x.id) ? `IPD, ${admission(x.id)!.unit}` : 'OPD'}
                    </span>
                  </span>
                  <span>{dueFor(x.id) > 0 ? tk(dueFor(x.id)) : ''}</span>
                </button>
              </li>
            ))}
            {!list.length && <li className="p-2 text-sm">No patient found.</li>}
          </ul>
        </section>
        {!p ? (
          <p className="panel text-sm">
            Choose a patient to see their bill. The list shows admitted patients and anyone with a due or
            deposit; search to find others.
          </p>
        ) : (
          <div className="space-y-4">
            <dl className="panel flex flex-wrap gap-x-10 gap-y-3">
              <div>
                <dt className="text-sm text-slate-500">{adm ? `IPD, ${adm.unit}` : 'OPD'}</dt>
                <dd className="text-xl font-extrabold">{p.name}</dd>
              </div>
              <div>
                <dt className="text-sm text-slate-500">Total due</dt>
                <dd className="text-xl font-extrabold">{tk(dueFor(p.id))}</dd>
              </div>
              <div>
                <dt className="text-sm text-slate-500">Advance balance</dt>
                <dd className="text-xl font-extrabold">{tk(deposit)}</dd>
              </div>
              {adm && (
                <div>
                  <dt className="text-sm text-slate-500">Bed charge so far (billed at discharge)</dt>
                  <dd className="text-xl font-extrabold">{tk(stayDays(adm.since) * BED_RATE[adm.type])}</dd>
                </div>
              )}
            </dl>
            {!invoices.length && <p className="panel text-sm">No bills yet.</p>}
            {invoices.map(i => (
              <Bill
                key={i.id}
                inv={i}
                onReceipt={() => {
                  setReceipt(i.id)
                  window.scrollTo(0, 0)
                }}
              />
            ))}
            <form onSubmit={charge} className="panel grid gap-2 sm:grid-cols-[1fr_9rem_auto]">
              <h2 className="font-bold sm:col-span-3">Add a charge</h2>
              <input
                required
                name="title"
                list="charges"
                aria-label="Charge description"
                placeholder="Description"
                className="field"
              />
              <datalist id="charges">
                {[
                  'Dressing',
                  'Oxygen',
                  'Operation theatre charge',
                  'Nursing service',
                  'ECG',
                  'X-ray',
                  'Medicine and supplies'
                ].map(c => (
                  <option key={c} value={c} />
                ))}
              </datalist>
              <input
                required
                name="amount"
                type="number"
                min={1}
                aria-label="Charge amount"
                placeholder="৳"
                className="field"
              />
              <button className="btn">Add to bill</button>
            </form>
            <form onSubmit={deposits} className="panel grid gap-2 sm:grid-cols-4">
              <h2 className="font-bold sm:col-span-4">Take advance deposit</h2>
              <input
                required
                name="amount"
                type="number"
                min={1}
                aria-label="Advance amount"
                placeholder="Amount ৳"
                className="field"
              />
              <select name="method" aria-label="Advance method" className="field">
                {PAY_METHODS.map(m => (
                  <option key={m}>{m}</option>
                ))}
              </select>
              <input
                name="ref"
                aria-label="Transaction reference"
                placeholder="Transaction ID (optional)"
                className="field"
              />
              <button className="btn disabled:opacity-40" disabled={!open}>
                Receive advance
              </button>
            </form>
            {deposit > 0 && (
              <form onSubmit={refundAdvance} className="panel grid gap-2 sm:grid-cols-[9rem_1fr_auto]">
                <h2 className="font-bold sm:col-span-3">Request advance refund (needs approval)</h2>
                <input
                  required
                  name="amount"
                  type="number"
                  min={1}
                  max={approvable(db, 'REFUND', pid)}
                  aria-label="Refund amount"
                  placeholder="৳"
                  className="field"
                />
                <input
                  required
                  name="reason"
                  aria-label="Refund reason"
                  placeholder="Reason"
                  className="field"
                />
                <button className="btn !bg-ink">Request refund</button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

function Bill({ inv, onReceipt }: { inv: Invoice; onReceipt: () => void }) {
  const { db, user, update } = useCure()
  const [mode, setMode] = useState<'' | 'pay' | 'DISCOUNT' | 'REFUND'>('')
  const [split, setSplit] = useState<Record<string, string>>({})
  const [refs, setRefs] = useState<Record<string, string>>({})
  const due = dueOf(db, inv),
    got = collected(db, inv),
    deposit = approvable(db, 'REFUND', inv.patientId),
    open = !!openShift(db)
  const total = PAY_METHODS.reduce((s, m) => s + (+split[m] || 0), 0)
  const pay = (e: FormEvent) => {
    e.preventDefault()
    const parts: Split = Object.fromEntries(
      PAY_METHODS.map(m => [m, { amount: +split[m] || 0, ref: refs[m] }])
    )
    update(d => collect(d, inv.id, parts, user!.name), `${tk(total)} collected on ${inv.id}`)
    setSplit({})
    setRefs({})
    setMode('')
  }
  const ask = (e: FormEvent<HTMLFormElement>) => {
    const f = formData(e),
      type = mode as 'DISCOUNT' | 'REFUND'
    update(
      d =>
        +f.amount > approvable(d, type, inv.patientId, inv.id)
          ? {}
          : {
              approvals: [
                {
                  id: 'AP-' + uid().slice(-5).toUpperCase(),
                  type,
                  patientId: inv.patientId,
                  invoiceId: inv.id,
                  amount: +f.amount,
                  reason: f.reason,
                  by: user!.name,
                  at: new Date().toISOString(),
                  status: 'PENDING' as const
                },
                ...d.approvals
              ]
            },
      `${type.toLowerCase()} requested on ${inv.id}`
    )
    setMode('')
  }
  const waiting = db.approvals.filter(
    a =>
      a.invoiceId === inv.id &&
      (a.status === 'PENDING' || a.status === 'APPROVED') &&
      !(a.type === 'DISCOUNT' && a.status === 'APPROVED')
  )
  return (
    <article className="panel space-y-3 text-sm">
      <div className="flex flex-wrap justify-between gap-2">
        <span>
          <b>{inv.title}</b>
          <br />
          <span className="text-slate-500">
            {inv.id}, {inv.date ?? '-'}
          </span>
        </span>
        <span className="text-right">
          Bill {tk(inv.amount)}
          {!!inv.discount && <>, discount/refund {tk(inv.discount)}</>}
          <br />
          Paid {tk(got)},{' '}
          <b className={due ? 'text-red-600' : 'text-green-800'}>{due ? `due ${tk(due)}` : 'settled'}</b>
        </span>
      </div>
      {waiting.map(a => (
        <p key={a.id} className="text-amber-700">
          {a.type === 'REFUND' ? 'Refund' : 'Discount'} {tk(a.amount)}{' '}
          {a.status === 'PENDING'
            ? 'is waiting for approval'
            : 'is approved: pay it out under Discounts and refunds'}
          .
        </p>
      ))}
      <div className="flex flex-wrap items-center gap-3">
        {due > 0 && (
          <button
            className="btn disabled:opacity-40"
            disabled={!open}
            onClick={() => {
              setMode(mode === 'pay' ? '' : 'pay')
              setSplit({ Cash: String(due) })
            }}
          >
            Collect payment
          </button>
        )}
        {due > 0 && deposit > 0 && (
          <button
            className="text-primary"
            onClick={() => update(d => adjustAdvance(d, inv.id, user!.name), `Deposit used on ${inv.id}`)}
          >
            Use advance ({tk(Math.min(due, deposit))})
          </button>
        )}
        {approvable(db, 'DISCOUNT', inv.patientId, inv.id) > 0 && (
          <button onClick={() => setMode(mode === 'DISCOUNT' ? '' : 'DISCOUNT')}>Request discount</button>
        )}
        {approvable(db, 'REFUND', inv.patientId, inv.id) > 0 && (
          <button onClick={() => setMode(mode === 'REFUND' ? '' : 'REFUND')}>Request refund</button>
        )}
        <button onClick={onReceipt}>Money receipt</button>
      </div>
      {mode === 'pay' && (
        <form onSubmit={pay} className="space-y-2 border-t pt-3">
          <p className="text-slate-500">Split across any methods. A smaller total is a partial payment.</p>
          {PAY_METHODS.map(m => (
            <div key={m} className="grid grid-cols-[4rem_1fr_1fr] items-center gap-2">
              <span className="font-bold">{m}</span>
              <input
                type="number"
                min={0}
                aria-label={`${m} amount`}
                placeholder="৳"
                className="field !py-1.5"
                value={split[m] ?? ''}
                onChange={e => setSplit({ ...split, [m]: e.target.value })}
              />
              {m === 'Cash' ? (
                <span />
              ) : (
                <input
                  aria-label={`${m} reference`}
                  placeholder="Transaction ID"
                  className="field !py-1.5"
                  value={refs[m] ?? ''}
                  onChange={e => setRefs({ ...refs, [m]: e.target.value })}
                />
              )}
            </div>
          ))}
          {total > due && (
            <p role="alert" className="text-red-600">
              This is {tk(total - due)} more than the due. Take extra money as an advance instead.
            </p>
          )}
          <button className="btn disabled:opacity-40" disabled={!open || total <= 0 || total > due}>
            Receive {tk(total)}
            {total > 0 && total < due && `, ${tk(due - total)} stays due`}
          </button>
        </form>
      )}
      {(mode === 'DISCOUNT' || mode === 'REFUND') && (
        <form key={mode} onSubmit={ask} className="flex flex-wrap gap-2 border-t pt-3">
          <input
            required
            name="amount"
            type="number"
            min={1}
            max={approvable(db, mode, inv.patientId, inv.id)}
            aria-label={`${mode.toLowerCase()} amount`}
            placeholder={`Up to ${approvable(db, mode, inv.patientId, inv.id)}`}
            className="field !w-36"
          />
          <input required name="reason" aria-label="Reason" placeholder="Reason" className="field !w-56" />
          <button className="btn !bg-ink">Send for approval</button>
        </form>
      )}
    </article>
  )
}

function Receipt({ inv, onClose }: { inv: Invoice; onClose: () => void }) {
  const { db } = useCure()
  const payments = db.payments.filter(p => p.invoiceId === inv.id)
  const line = (k: string, v: string) => (
    <p key={k} className="flex justify-between gap-4 border-t py-1">
      <span>{k}</span>
      <b>{v}</b>
    </p>
  )
  return (
    <div className="max-w-lg">
      <div id="slip" className="panel space-y-2 text-sm">
        <header className="border-b-2 border-primary pb-2">
          <h2 className="text-xl font-extrabold">CureBD money receipt</h2>
          <p>
            {inv.id}, {inv.date ?? '-'}
          </p>
        </header>
        <p>
          Patient: <b>{db.patients.find(p => p.id === inv.patientId)?.name ?? 'Guest'}</b>
        </p>
        {line(inv.title, tk(inv.amount + (inv.claim?.covered ?? 0)))}
        {inv.claim && line(`Covered by ${inv.claim.partner}`, '− ' + tk(inv.claim.covered))}
        {!!inv.discount && line('Discount and refunds', '− ' + tk(inv.discount))}
        {payments.map(p =>
          line(
            `${p.kind === 'REFUND' ? 'Refunded' : p.kind === 'ADJUST' ? 'From advance' : `Paid by ${p.method}`}${p.ref && p.kind === 'PAYMENT' ? ` (${p.ref})` : ''}, ${dateTimeOf(p.at)}, ${p.id}`,
            (p.kind === 'REFUND' ? '− ' : '') + tk(p.amount)
          )
        )}
        {line('Due', tk(dueOf(db, inv)))}
      </div>
      <div className="mt-2 flex gap-3 print:hidden">
        <button className="btn" onClick={() => window.print()}>
          Print receipt
        </button>
        <button onClick={onClose}>Close</button>
      </div>
    </div>
  )
}
