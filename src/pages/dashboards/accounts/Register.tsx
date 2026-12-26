import { useState, type FormEvent } from 'react'
import { useCure } from '../../../context/CureContext'
import { tk } from '../../../components/ui'
import { openShift, shiftTotals } from '../../../billing'
import { dateTimeOf, formData } from '../../../utils'
import { OpenShift } from './shared'
import type { Shift } from '../../../types'

export default function Register() {
  const { db, update } = useCure()
  const [sheet, setSheet] = useState('')
  const [counted, setCounted] = useState('')
  const now = openShift(db)
  const close = (e: FormEvent<HTMLFormElement>) => {
    const f = formData(e),
      id = now!.id
    update(
      d => ({
        shifts: d.shifts.map(s =>
          s.id === id && !s.closedAt
            ? {
                ...s,
                closedAt: new Date().toISOString(),
                counted: +f.counted,
                expected: shiftTotals(d, id).expected,
                handedTo: f.handedTo,
                note: f.note
              }
            : s
        )
      }),
      'Shift closed and handed over'
    )
    setCounted('')
    setSheet(id)
  }
  const chosen = db.shifts.find(s => s.id === sheet) ?? now
  const diff = now && counted !== '' ? +counted - shiftTotals(db, now.id).expected : 0
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold print:hidden">Daily cash register</h1>
      <OpenShift />
      {chosen && <Sheet shift={chosen} />}
      {chosen && (
        <div className="flex gap-3 print:hidden">
          <button className="btn" onClick={() => window.print()}>
            Print handover sheet
          </button>
          {sheet && (
            <button onClick={() => setSheet('')}>{now ? 'Back to current shift' : 'Close sheet'}</button>
          )}
        </div>
      )}
      {now && !sheet && (
        <form onSubmit={close} className="panel grid gap-2 sm:grid-cols-3 print:hidden">
          <h2 className="font-bold sm:col-span-3">Close shift and hand over</h2>
          <input
            required
            name="counted"
            type="number"
            min={0}
            aria-label="Cash counted in drawer"
            placeholder="Cash counted ৳"
            className="field"
            value={counted}
            onChange={e => setCounted(e.target.value)}
          />
          <input
            required
            name="handedTo"
            aria-label="Handed over to"
            placeholder="Handed over to"
            className="field"
          />
          <input
            name="note"
            required={diff !== 0}
            aria-label="Note"
            placeholder={diff ? 'Explain the difference' : 'Note (optional)'}
            className="field"
          />
          {counted !== '' && (
            <p className={`font-bold sm:col-span-3 ${diff ? 'text-red-600' : 'text-green-800'}`}>
              {diff === 0 ? 'Drawer matches.' : `${tk(Math.abs(diff))} ${diff > 0 ? 'over' : 'short'}`}
            </p>
          )}
          <button className="btn sm:col-span-3">Close shift</button>
        </form>
      )}
      <ul className="panel divide-y print:hidden">
        <li className="pb-2 font-bold">Closed shifts</li>
        {!db.shifts.some(s => s.closedAt) && <li className="pt-2 text-sm">No shift has been closed yet.</li>}
        {db.shifts
          .filter(s => s.closedAt)
          .map(s => {
            const d = s.counted! - s.expected!
            return (
              <li key={s.id} className="flex flex-wrap justify-between gap-2 py-2 text-sm">
                <span>
                  <b>{s.id}</b> {s.openedBy} to {s.handedTo}, {dateTimeOf(s.closedAt!)}
                </span>
                <span className="flex gap-3">
                  {tk(s.counted!)}
                  {d !== 0 && (
                    <b className="text-red-600">
                      {d > 0 ? '+' : '−'}
                      {tk(Math.abs(d))}
                    </b>
                  )}
                  <button
                    className="text-primary"
                    onClick={() => {
                      setSheet(s.id)
                      window.scrollTo(0, 0)
                    }}
                  >
                    Sheet
                  </button>
                </span>
              </li>
            )
          })}
      </ul>
    </div>
  )
}

function Sheet({ shift }: { shift: Shift }) {
  const { db } = useCure()
  const t = shiftTotals(db, shift.id)
  const line = (k: string, v: string, bold?: boolean) => (
    <p className={`flex justify-between gap-4 border-t py-1 ${bold ? 'text-base font-extrabold' : ''}`}>
      <span>{k}</span>
      <span>{v}</span>
    </p>
  )
  return (
    <div id="slip" className="panel max-w-lg text-sm">
      <h2 className="text-lg font-extrabold">
        CureBD shift {shift.id}
        {shift.closedAt ? ' (closed)' : ' (open)'}
      </h2>
      <p className="mb-2">
        {shift.openedBy}, opened {dateTimeOf(shift.openedAt)}
      </p>
      {line('Opening cash', tk(t.opening))}
      {line('Cash collected', '+ ' + tk(t.cashIn))}
      {line('Cash refunds', '− ' + tk(t.refunds))}
      {line('Cash expenses', '− ' + tk(t.expenses))}
      {line(
        shift.closedAt ? 'Expected cash at closing' : 'Cash that should be in the drawer',
        tk(shift.expected ?? t.expected),
        true
      )}
      {shift.closedAt && (
        <>
          {line('Cash counted', tk(shift.counted!), true)}
          {line('Difference', tk(shift.counted! - shift.expected!))}
          {line('Handed to', shift.handedTo!)}
          {shift.note && line('Note', shift.note)}
        </>
      )}
      <h3 className="mt-3 font-bold">Net collection by method</h3>
      {t.byMethod.map(([m, v]) => (
        <div key={m}>{line(m, tk(v))}</div>
      ))}
      {shift.closedAt && (
        <p className="mt-6 flex justify-between pt-4">
          <span>Cashier signature</span>
          <span>Receiver signature</span>
        </p>
      )}
    </div>
  )
}
