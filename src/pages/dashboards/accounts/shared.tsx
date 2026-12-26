import { Link } from 'react-router-dom'
import { type FormEvent } from 'react'
import { uid, useCure } from '../../../context/CureContext'
import { tk } from '../../../components/ui'
import { approvable, decideApproval, openShift, payRefund, PAY_METHODS } from '../../../billing'
import { dateTimeOf, formData } from '../../../utils'
import type { PayMethod } from '../../../types'

/** Opens the cash register, carrying forward what the last shift counted. */
export function OpenShift() {
  const { db, user, update } = useCure()
  const last = db.shifts.find(s => s.closedAt)
  if (openShift(db)) return null
  const open = (e: FormEvent<HTMLFormElement>) => {
    const f = formData(e)
    update(
      d =>
        openShift(d)
          ? {}
          : {
              shifts: [
                {
                  id: 'SH-' + uid().slice(-5).toUpperCase(),
                  openedBy: user!.name,
                  openedAt: new Date().toISOString(),
                  opening: +f.opening
                },
                ...d.shifts
              ]
            },
      'Cash register opened'
    )
  }
  return (
    <form onSubmit={open} className="panel flex flex-wrap items-end gap-3 !border-red-300 print:hidden">
      <p className="w-full font-bold">
        The cash register is closed. Open a shift before taking or paying money.
      </p>
      <label className="text-sm">
        Opening cash (৳)
        <input
          required
          name="opening"
          type="number"
          min={0}
          defaultValue={last?.counted ?? ''}
          className="field !w-44"
        />
      </label>
      <button className="btn">Open register</button>
    </form>
  )
}

const tone = {
  PENDING: 'text-amber-700',
  APPROVED: 'text-green-800',
  REJECTED: 'text-red-600',
  PAID_OUT: 'text-slate-500'
}
/** Discount and refund requests. `decide` shows the approver's buttons; otherwise the cashier's pay-out. */
export function Requests({ decide }: { decide?: boolean }) {
  const { db, user, update } = useCure()
  const name = (id: string) => db.patients.find(p => p.id === id)?.name ?? 'Guest'
  const pay = (e: FormEvent<HTMLFormElement>, id: string) => {
    const f = formData(e)
    update(d => payRefund(d, id, f.method as PayMethod, user!.name), 'Refund paid out')
  }
  return (
    <ul className="panel divide-y">
      {!db.approvals.length && (
        <li className="flex flex-col items-center gap-3 py-8 text-center text-sm">
          No discount or refund requests.
          <Link to={location.pathname.startsWith('/admin') ? '/admin/billing' : '/accounts'} className="btn">
            Open billing
          </Link>
        </li>
      )}
      {db.approvals.map(a => (
        <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
          <span>
            <b>
              {a.type === 'REFUND' ? 'Refund' : 'Discount'} {tk(a.amount)}
            </b>
            , {name(a.patientId)}, {a.invoiceId ?? 'advance deposit'}
            <span className="block text-slate-500">
              {a.reason}. Asked by {a.by}, {dateTimeOf(a.at)}
              {a.decidedBy && `. Decided by ${a.decidedBy}`}
            </span>
          </span>
          <span className="flex flex-wrap items-center gap-3">
            <b className={tone[a.status]}>{a.status.replace('_', ' ').toLowerCase()}</b>
            {decide && a.status === 'PENDING' && (
              <>
                {a.amount > approvable(db, a.type, a.patientId, a.invoiceId, a.id) && (
                  <span className="text-red-600">More than what is left on the bill: reject it.</span>
                )}
                <button
                  className="btn disabled:opacity-40"
                  disabled={a.amount > approvable(db, a.type, a.patientId, a.invoiceId, a.id)}
                  onClick={() => update(d => decideApproval(d, a.id, true, user!.name), `Approved ${a.id}`)}
                >
                  Approve
                </button>
                <button
                  className="text-red-600"
                  onClick={() => update(d => decideApproval(d, a.id, false, user!.name), `Rejected ${a.id}`)}
                >
                  Reject
                </button>
              </>
            )}
            {!decide &&
              a.type === 'REFUND' &&
              a.status === 'APPROVED' &&
              (openShift(db) ? (
                <form onSubmit={e => pay(e, a.id)} className="flex gap-2">
                  <select name="method" aria-label="Refund method" className="field !w-28">
                    {PAY_METHODS.map(m => (
                      <option key={m}>{m}</option>
                    ))}
                  </select>
                  <button className="btn">Pay out</button>
                </form>
              ) : (
                <span>Open the register to pay</span>
              ))}
          </span>
        </li>
      ))}
    </ul>
  )
}
