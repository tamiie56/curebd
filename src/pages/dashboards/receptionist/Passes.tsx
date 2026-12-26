import { useState, type FormEvent } from 'react'
import { uid, useCure } from '../../../context/CureContext'
import { dateTimeOf, formData } from '../../../utils'
import type { VisitorPass } from '../../../types'

const LIMIT = { Attendant: 1, Visitor: 2 }
export default function Passes() {
  const { db, update } = useCure()
  const [badge, setBadge] = useState('')
  const [error, setError] = useState('')
  const name = (id: string) => db.patients.find(p => p.id === id)?.name ?? '-'
  const admitted = db.admissions.filter(a => !a.discharged)
  const active = db.passes.filter(p => !p.returnedAt && Date.parse(p.validUntil) > Date.now())
  const issue = (e: FormEvent<HTMLFormElement>) => {
    const f = formData(e),
      form = e.currentTarget
    const adm = admitted.find(a => a.id === f.admission)!
    const type = f.type as VisitorPass['type']
    if (active.filter(p => p.patientId === adm.patientId && p.type === type).length >= LIMIT[type])
      return setError(
        `${name(adm.patientId)} already has ${LIMIT[type]} active ${type.toLowerCase()} pass(es). Take one back first.`
      )
    const pass: VisitorPass = {
      id: 'VP-' + uid().slice(-5).toUpperCase(),
      type,
      name: f.name,
      phone: f.phone,
      relation: f.relation,
      patientId: adm.patientId,
      unit: adm.unit,
      issuedAt: new Date().toISOString(),
      validUntil: new Date(Date.now() + +f.hours * 36e5).toISOString()
    }
    update(d => ({ passes: [pass, ...d.passes] }), `${type} pass ${pass.id} issued`)
    setError('')
    setBadge(pass.id)
    form.reset()
  }
  const printed = db.passes.find(p => p.id === badge)
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold print:hidden">Visitor and attendant passes</h1>
      {printed && (
        <div className="max-w-xs">
          <article
            id="slip"
            className={`rounded-2xl border-4 bg-white p-4 text-center text-slate-900 ${printed.type === 'Attendant' ? 'border-accent' : 'border-primary'}`}
          >
            <p className="font-extrabold">CureBD</p>
            <p className="my-1 text-3xl font-extrabold uppercase">{printed.type}</p>
            <p className="text-xl font-bold">{printed.name}</p>
            <p className="text-sm">
              {printed.relation} of {name(printed.patientId)}
            </p>
            <p className="my-2 text-2xl font-extrabold">{printed.unit}</p>
            <p className="text-sm">Valid until {dateTimeOf(printed.validUntil)}</p>
            <p className="text-xs">{printed.id}. Return this badge when you leave.</p>
          </article>
          <div className="mt-2 flex gap-3 print:hidden">
            <button className="btn" onClick={() => window.print()}>
              Print badge
            </button>
            <button onClick={() => setBadge('')}>Close</button>
          </div>
        </div>
      )}
      <form onSubmit={issue} className="panel grid gap-2 sm:grid-cols-3 print:hidden">
        <select required name="admission" aria-label="Admitted patient" className="field sm:col-span-2">
          <option value="">{admitted.length ? 'Admitted patient' : 'No patient is admitted'}</option>
          {admitted.map(a => (
            <option key={a.id} value={a.id}>
              {name(a.patientId)}, {a.unit}
            </option>
          ))}
        </select>
        <select name="type" aria-label="Pass type" className="field">
          <option>Visitor</option>
          <option>Attendant</option>
        </select>
        <input required name="name" aria-label="Visitor name" placeholder="Visitor name" className="field" />
        <input
          required
          name="phone"
          type="tel"
          pattern="01[3-9][0-9]{8}"
          title="11-digit mobile number"
          aria-label="Visitor mobile"
          placeholder="01XXXXXXXXX"
          className="field"
        />
        <input
          required
          name="relation"
          aria-label="Relation"
          placeholder="Relation to patient"
          className="field"
        />
        <select name="hours" aria-label="Valid for" className="field">
          <option value="2">Valid 2 hours</option>
          <option value="12">Valid 12 hours</option>
          <option value="24">Valid 24 hours</option>
        </select>
        <button className="btn sm:col-span-2">Issue pass</button>
        {error && (
          <p role="alert" className="text-sm text-red-600 sm:col-span-3">
            {error}
          </p>
        )}
        <p className="text-sm text-slate-500 sm:col-span-3">
          Limit per patient: {LIMIT.Attendant} attendant and {LIMIT.Visitor} visitors at a time.
        </p>
      </form>
      <ul className="panel divide-y print:hidden">
        <li className="pb-2 font-bold">Active passes ({active.length})</li>
        {active.map(p => (
          <li key={p.id} className="flex flex-wrap justify-between gap-2 py-2 text-sm">
            <span>
              <b>{p.name}</b>, {p.type.toLowerCase()} for {name(p.patientId)}, {p.unit}. Until{' '}
              {dateTimeOf(p.validUntil)}
            </span>
            <span className="flex gap-3">
              <button
                onClick={() => {
                  setBadge(p.id)
                  window.scrollTo(0, 0)
                }}
              >
                Badge
              </button>
              <button
                className="text-red-600"
                onClick={() =>
                  update(
                    d => ({
                      passes: d.passes.map(x =>
                        x.id === p.id ? { ...x, returnedAt: new Date().toISOString() } : x
                      )
                    }),
                    `Pass ${p.id} returned`
                  )
                }
              >
                Mark returned
              </button>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
