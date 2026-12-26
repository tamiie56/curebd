import { useState, type FormEvent } from 'react'
import { useCure } from '../context/CureContext'
import { today, usableUnits } from '../utils'
import BloodGrid from './BloodGrid'
import BloodRequestForm from './BloodRequestForm'
import DonorForm from './DonorForm'

/** Blood bank workspace shared by the admin and staff panels. */
export default function BloodDesk() {
  const { db, decideBlood, logDonation, update } = useCure()
  const [note, setNote] = useState('')
  const pending = db.bloodRequests.filter(r => r.status === 'PENDING')
  const decided = db.bloodRequests.filter(r => r.status !== 'PENDING')
  const expired = db.bloodStock.filter(b => b.expiry < today())
  const where = (id?: string) => db.admissions.find(a => a.id === id)?.unit
  const donate = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const error = logDonation(String(f.get('donorId')), String(f.get('collected')))
    setNote(error ?? 'Donation added to stock.')
    if (!error) e.currentTarget.reset()
  }
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold">Blood bank</h1>
      <BloodGrid />
      <section className="panel">
        <h2 className="font-bold">Requests waiting for approval</h2>
        {!pending.length && <p className="py-2 text-sm text-slate-500">No requests are waiting.</p>}
        <ul className="divide-y">
          {pending.map(r => {
            const have = usableUnits(db.bloodStock, r.group)
            return (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                <span>
                  <b>
                    {r.units} × {r.group}
                  </b>{' '}
                  for {r.patientName}
                  {where(r.admissionId) && ` (${where(r.admissionId)})`}, {r.phone}
                  <br />
                  <span className="text-slate-500">
                    {r.id}, needed {r.needBy}, {r.reason}. {have} in stock.
                  </span>
                </span>
                <span className="flex gap-3">
                  <button
                    className="btn disabled:opacity-40"
                    disabled={have < r.units}
                    onClick={() => decideBlood(r.id, true)}
                  >
                    Approve and issue
                  </button>
                  <button className="text-red-600" onClick={() => decideBlood(r.id, false)}>
                    Reject
                  </button>
                </span>
                {have < r.units && (
                  <p className="w-full text-red-700">
                    Not enough {r.group}. Log a donation or contact a donor below.
                  </p>
                )}
              </li>
            )
          })}
        </ul>
        <p className="mt-2 text-xs text-slate-500">
          Cross-match every unit before transfusion. Only the exact group is issued here.
        </p>
      </section>
      <div className="grid items-start gap-5 xl:grid-cols-2">
        <BloodRequestForm staff />
        <div className="space-y-5">
          <form onSubmit={donate} className="panel space-y-2">
            <h2 className="font-bold">Log a donation (1 unit)</h2>
            <select required name="donorId" aria-label="Donor" className="field">
              <option value="">Registered donor</option>
              {db.donors.map(d => (
                <option key={d.id} value={d.id}>
                  {d.name}, {d.group}
                </option>
              ))}
            </select>
            <label className="block text-sm">
              Collected on
              <input
                required
                type="date"
                name="collected"
                max={today()}
                defaultValue={today()}
                className="field"
              />
            </label>
            <label className="flex gap-2 text-sm">
              <input required type="checkbox" />
              Screened negative for HIV, hepatitis B, hepatitis C, syphilis and malaria
            </label>
            <button className="btn">Add to stock</button>
            {note && (
              <p role="status" className="text-sm">
                {note}
              </p>
            )}
          </form>
          <DonorForm />
        </div>
      </div>
      <section className="panel overflow-x-auto">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-bold">Stock and expiry</h2>
          {expired.length > 0 && (
            <button
              className="text-sm font-bold text-red-600"
              onClick={() =>
                update(
                  d => ({ bloodStock: d.bloodStock.filter(b => b.expiry >= today()) }),
                  'Expired blood discarded'
                )
              }
            >
              Discard expired units
            </button>
          )}
        </div>
        <table className="mt-2 w-full whitespace-nowrap text-left text-sm">
          <thead>
            <tr>
              {['Group', 'Units', 'Collected', 'Expires'].map(h => (
                <th key={h} className="pb-2 pr-6 text-slate-500">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[...db.bloodStock]
              .sort((a, b) => a.expiry.localeCompare(b.expiry))
              .map(b => (
                <tr key={b.id} className={`border-t ${b.expiry < today() ? 'text-red-700' : ''}`}>
                  <td className="py-2 pr-6 font-bold">{b.group}</td>
                  <td>{b.units}</td>
                  <td>{b.collected}</td>
                  <td>
                    {b.expiry}
                    {b.expiry < today() && ' (expired)'}
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </section>
      <div className="grid items-start gap-5 xl:grid-cols-2">
        <section className="panel">
          <h2 className="font-bold">Donors</h2>
          {db.donors.map(d => (
            <p key={d.id} className="border-t py-2 text-sm">
              <b>{d.group}</b> {d.name}, {d.phone}, last donated {d.lastDonation ?? 'not recorded'}
            </p>
          ))}
        </section>
        <section className="panel">
          <h2 className="font-bold">Decided requests</h2>
          {!decided.length && <p className="text-sm text-slate-500">None yet.</p>}
          {decided.map(r => (
            <p key={r.id} className="border-t py-2 text-sm">
              {r.id}: {r.units} × {r.group}, {r.patientName}, {r.status.toLowerCase()}
            </p>
          ))}
        </section>
      </div>
    </div>
  )
}
