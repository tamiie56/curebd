import { useState, type FormEvent } from 'react'
import { useLocation } from 'react-router-dom'
import { useCure } from '../../../context/CureContext'
import { today } from '../../../utils'
import TransportForm from '../../../components/TransportForm'
const fields = [
  ['bp', 'BP (120/80)'],
  ['pulse', 'Pulse (bpm)'],
  ['temp', 'Temp (°F)'],
  ['spo2', 'SpO2 (%)'],
  ['sugar', 'Sugar (mmol/L)']
] as const
const times = ['8:00 AM', '2:00 PM', '9:00 PM']
export default function Nurse() {
  const { db, user, update } = useCure()
  const page = useLocation().pathname.split('/')[2]
  const [sent, setSent] = useState('')
  const stamp = () => new Date().toLocaleString('en-GB')
  const read = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>
    e.currentTarget.reset()
    return f
  }
  const active = db.admissions.filter(a => !a.discharged)
  const name = (id: string) => db.patients.find(p => p.id === id)?.name ?? '-'
  if (page === 'handover')
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-extrabold">Handover and alerts</h1>
        <form
          className="panel space-y-2"
          onSubmit={e => {
            const f = read(e)
            update(
              d => ({
                alerts: [
                  {
                    id: 'al' + Date.now(),
                    at: stamp(),
                    doctorId: f.doctorId,
                    text: `${f.text} (from ${user?.name})`,
                    seen: false
                  },
                  ...d.alerts
                ]
              }),
              'Doctor called'
            )
            setSent(db.doctors.find(d => d.id === f.doctorId)?.name ?? '')
          }}
        >
          <h2 className="font-bold">Call a doctor</h2>
          <select required name="doctorId" aria-label="Doctor" className="field">
            <option value="">Choose doctor</option>
            {db.doctors.map(d => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
          <input
            required
            name="text"
            aria-label="Reason"
            placeholder="Patient, bed and reason"
            className="field"
          />
          <button className="btn !bg-red-600">Send call alert</button>
          {sent && (
            <p role="status" className="text-sm">
              Alert sent to {sent}.
            </p>
          )}
        </form>
        <form
          className="panel space-y-2"
          onSubmit={e => {
            const { text } = read(e)
            update(
              d => ({
                notes: [{ id: 'n' + Date.now(), at: stamp(), by: user?.name ?? '', text }, ...d.notes]
              }),
              'Handover note added'
            )
          }}
        >
          <textarea
            required
            name="text"
            aria-label="Handover note"
            placeholder="Shift handover note"
            className="field"
          />
          <button className="btn">Save note</button>
        </form>
        <TransportForm />
        {db.notes.map(n => (
          <div key={n.id} className="panel text-sm">
            <p>{n.text}</p>
            <p className="text-slate-500">
              {n.by}, {n.at}
            </p>
          </div>
        ))}
      </div>
    )
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold">Admitted patients</h1>
      {!active.length && <p className="panel">No patients are admitted.</p>}
      {active.map(a => {
        const rx = db.prescriptions
          .filter(r => r.patientId === a.patientId && r.items?.length)
          .sort((x, y) => y.date.localeCompare(x.date))[0]
        const meds =
          rx?.items?.flatMap(i =>
            i.dose.split('+').flatMap((n, s) =>
              +n !== 0 && times[s]
                ? [
                    {
                      key: `${today()}|${a.patientId}|${i.name}|${s}`,
                      label: `${times[s]}: ${i.name}, ${n}, ${i.meal.toLowerCase()}`
                    }
                  ]
                : []
            )
          ) ?? []
        const last = db.vitals.find(v => v.patientId === a.patientId)
        return (
          <article key={a.id} className="panel space-y-3">
            <h2 className="font-bold">
              {a.unit}: {name(a.patientId)}
            </h2>
            <form
              className="grid grid-cols-2 gap-2 lg:grid-cols-6"
              onSubmit={e => {
                const f = read(e)
                update(
                  d => ({
                    vitals: [
                      {
                        id: 'v' + Date.now(),
                        patientId: a.patientId,
                        at: stamp(),
                        bp: f.bp,
                        pulse: f.pulse,
                        temp: f.temp,
                        spo2: f.spo2,
                        sugar: f.sugar
                      },
                      ...d.vitals
                    ]
                  }),
                  'Vitals logged'
                )
              }}
            >
              {fields.map(([k, l]) => (
                <input
                  key={k}
                  required
                  name={k}
                  aria-label={l}
                  placeholder={l}
                  className="field"
                  type={k === 'bp' ? 'text' : 'number'}
                  step="0.1"
                  min={0}
                  pattern={k === 'bp' ? '\\d{2,3}/\\d{2,3}' : undefined}
                />
              ))}
              <button className="btn">Log vitals</button>
            </form>
            {last && (
              <p className="text-sm">
                Last, {last.at}: BP {last.bp}, pulse {last.pulse}, temp {last.temp}, SpO2 {last.spo2}, sugar{' '}
                {last.sugar}
              </p>
            )}
            <div>
              <p className="font-bold">Medication today</p>
              {!meds.length && <p className="text-sm">No prescription on file.</p>}
              {meds.map(m => (
                <label key={m.key} className="flex gap-2 py-1 text-sm">
                  <input
                    type="checkbox"
                    checked={db.given.includes(m.key)}
                    onChange={e =>
                      update(
                        d => ({
                          given: e.target.checked ? [...d.given, m.key] : d.given.filter(k => k !== m.key)
                        }),
                        `${e.target.checked ? 'Given' : 'Unmarked'}: ${m.label}`
                      )
                    }
                  />
                  {m.label}
                  {db.given.includes(m.key) && <b className="text-green-800">Given</b>}
                </label>
              ))}
            </div>
          </article>
        )
      })}
    </div>
  )
}
