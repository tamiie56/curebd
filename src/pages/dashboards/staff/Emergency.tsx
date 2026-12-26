import { useEffect, useState, type FormEvent } from 'react'
import { useCure } from '../../../context/CureContext'
import type { ErCase, Triage } from '../../../types'

const levels: Record<Triage, { label: string; band: string; soft: string; on: string }> = {
  RED: { label: 'Critical', band: 'border-l-red-600', soft: 'bg-red-50', on: 'peer-checked:bg-red-600' },
  YELLOW: {
    label: 'Urgent',
    band: 'border-l-amber-400',
    soft: 'bg-amber-50',
    on: 'peer-checked:bg-amber-500'
  },
  GREEN: {
    label: 'Standard',
    band: 'border-l-green-600',
    soft: 'bg-green-50',
    on: 'peer-checked:bg-green-700'
  }
}
const order: Triage[] = ['RED', 'YELLOW', 'GREEN']

function CaseCard({ c }: { c: ErCase }) {
  const { db, update, erTreat, erClose } = useCure()
  const [bed, setBed] = useState('')
  const [unit, setUnit] = useState('')
  const p = db.patients.find(x => x.id === c.patientId)
  const level = levels[c.priority]
  const erBeds = db.beds.filter(b => b.type === 'Emergency' && b.status === 'Available')
  const inpatient = db.beds
    .filter(b => b.type !== 'Emergency' && b.status === 'Available')
    .sort((a, b) => Number(b.type === 'ICU') - Number(a.type === 'ICU'))
  const admitted = db.admissions.find(a => a.patientId === c.patientId && !a.discharged)
  const mins = Math.max(0, Math.floor((Date.now() - Date.parse(c.arrived)) / 60000))
  return (
    <li className={`rounded-xl border border-l-8 border-slate-200 p-4 text-sm ${level.band} ${level.soft}`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <p className="text-base">
          <b>{p?.name ?? 'Unknown'}</b>
          {p?.age ? `, ${p.age} y` : ''}
          {p?.blood ? `, ${p.blood}` : ''}
        </p>
        <select
          aria-label={`Priority of ${p?.name}`}
          className="rounded-lg border bg-white px-2 py-1 font-bold"
          value={c.priority}
          onChange={e =>
            update(
              d => ({
                erCases: d.erCases.map(x =>
                  x.id === c.id ? { ...x, priority: e.target.value as Triage } : x
                )
              }),
              `Re-triaged to ${e.target.value}`
            )
          }
        >
          {order.map(t => (
            <option key={t} value={t}>
              {levels[t].label}
            </option>
          ))}
        </select>
      </div>
      <p>{c.complaint}</p>
      <p className="text-slate-600">
        {c.status === 'WAITING' ? `Waiting ${mins} min` : `In treatment, ${c.bed}`}
        {c.bp && `, BP ${c.bp}`}
        {c.pulse && `, pulse ${c.pulse}`}
        {c.spo2 && `, SpO2 ${c.spo2}%`}
      </p>
      {p?.allergies && <p className="font-bold text-red-700">Allergy: {p.allergies}</p>}
      <div className="mt-2 flex flex-wrap items-center gap-2">
        {c.status === 'WAITING' && (
          <>
            <select
              aria-label="Emergency bed"
              className="field !w-40"
              value={bed}
              onChange={e => setBed(e.target.value)}
            >
              <option value="">{erBeds.length ? 'ER bed' : 'No ER bed free'}</option>
              {erBeds.map(b => (
                <option key={b.id}>{b.id}</option>
              ))}
            </select>
            <button
              className="btn disabled:opacity-40"
              disabled={!erBeds.some(b => b.id === bed)}
              onClick={() => erTreat(c.id, bed)}
            >
              Start treatment
            </button>
          </>
        )}
        {admitted ? (
          <span>Already admitted in {admitted.unit}.</span>
        ) : (
          <>
            <select
              aria-label="Admit to"
              className="field !w-40"
              value={unit}
              onChange={e => setUnit(e.target.value)}
            >
              <option value="">ICU or ward bed</option>
              {inpatient.map(b => (
                <option key={b.id}>{b.id}</option>
              ))}
            </select>
            <button
              className="btn !bg-ink disabled:opacity-40"
              disabled={!inpatient.some(b => b.id === unit)}
              onClick={() => erClose(c.id, unit)}
            >
              Admit
            </button>
          </>
        )}
        <button className="text-slate-600" onClick={() => erClose(c.id)}>
          Discharge
        </button>
      </div>
    </li>
  )
}

export default function Emergency() {
  const { db, erIntake } = useCure()
  const [patientId, setPatientId] = useState('')
  const [, tick] = useState(0)
  useEffect(() => {
    const t = setInterval(() => tick(n => n + 1), 30000)
    return () => clearInterval(t)
  }, [])
  const known = db.patients.find(p => p.id === patientId)
  const open = db.erCases.filter(c => c.status === 'WAITING' || c.status === 'IN_TREATMENT')
  // waiting before in treatment, then by priority, then first come first served
  const sorted = [...open].sort(
    (a, b) =>
      Number(a.status !== 'WAITING') - Number(b.status !== 'WAITING') ||
      order.indexOf(a.priority) - order.indexOf(b.priority) ||
      a.arrived.localeCompare(b.arrived)
  )
  const free = (type: 'Emergency' | 'ICU') =>
    `${db.beds.filter(b => b.type === type && b.status === 'Available').length} of ${db.beds.filter(b => b.type === type).length}`
  const intake = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>
    erIntake({
      patientId: patientId || undefined,
      name: f.name?.trim() || 'Unknown patient',
      age: f.age ? +f.age : undefined,
      phone: f.phone || undefined,
      complaint: f.complaint.trim(),
      priority: f.priority as Triage,
      bp: f.bp,
      pulse: f.pulse,
      spo2: f.spo2
    })
    e.currentTarget.reset()
    setPatientId('')
  }
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold">Emergency room</h1>
      <p className="panel flex flex-wrap gap-x-8 gap-y-1">
        {order.map(t => (
          <span key={t}>
            {levels[t].label}: <b>{open.filter(c => c.priority === t).length}</b>
          </span>
        ))}
        <span>
          ER beds free: <b>{free('Emergency')}</b>
        </span>
        <span>
          ICU beds free: <b>{free('ICU')}</b>
        </span>
      </p>
      <form onSubmit={intake} className="panel grid gap-2 sm:grid-cols-6">
        <h2 className="font-bold sm:col-span-6">Quick intake</h2>
        <fieldset className="grid grid-cols-3 gap-2 sm:col-span-6">
          <legend className="sr-only">Priority</legend>
          {order.map(t => (
            <label key={t} className="cursor-pointer">
              <input required type="radio" name="priority" value={t} className="peer sr-only" />
              <span
                className={`block rounded-xl border-2 border-l-8 bg-white py-3 text-center font-bold peer-checked:text-white peer-focus-visible:ring-4 peer-focus-visible:ring-primary/40 ${levels[t].band} ${levels[t].on}`}
              >
                {levels[t].label}
              </span>
            </label>
          ))}
        </fieldset>
        <select
          aria-label="Existing patient"
          className="field sm:col-span-2"
          value={patientId}
          onChange={e => setPatientId(e.target.value)}
        >
          <option value="">New patient</option>
          {db.patients.map(p => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        {known ? (
          <p className="self-center text-sm sm:col-span-4">
            Record linked{known.blood && `, ${known.blood}`}
            {known.allergies && <b className="text-red-700">, allergy: {known.allergies}</b>}
          </p>
        ) : (
          <>
            <input
              name="name"
              aria-label="Name"
              placeholder="Name (empty if unknown)"
              className="field sm:col-span-2"
            />
            <input
              name="age"
              type="number"
              min={0}
              max={120}
              aria-label="Age"
              placeholder="Age"
              className="field"
            />
            <input name="phone" type="tel" aria-label="Phone" placeholder="Phone" className="field" />
          </>
        )}
        <input
          required
          name="complaint"
          aria-label="Main complaint"
          placeholder="Main complaint"
          className="field sm:col-span-3"
        />
        <input name="bp" aria-label="Blood pressure" placeholder="BP" className="field" />
        <input name="pulse" type="number" min={0} aria-label="Pulse" placeholder="Pulse" className="field" />
        <input
          name="spo2"
          type="number"
          min={0}
          max={100}
          aria-label="SpO2"
          placeholder="SpO2 %"
          className="field"
        />
        <button className="btn !bg-red-600 sm:col-span-6">Add to emergency queue</button>
      </form>
      {!sorted.length && <p className="panel text-sm text-slate-500">The emergency queue is empty.</p>}
      <ul className="space-y-3">
        {sorted.map(c => (
          <CaseCard key={c.id} c={c} />
        ))}
      </ul>
    </div>
  )
}
