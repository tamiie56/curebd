import { useState } from 'react'
import { useCure } from '../../../context/CureContext'
import RxSheet from '../../../components/RxSheet'
import SurgeryHistory from '../../../components/SurgeryHistory'
import { today } from '../../../utils'
import type { Appointment, RxItem } from '../../../types'
const tests = [
  ['CBC', 500],
  ['Lipid profile', 1200],
  ['Blood sugar', 200],
  ['ECG', 400],
  ['Urine R/E', 250]
] as const
export default function Consult({ appt, onBack }: { appt: Appointment; onBack: () => void }) {
  const { db, update } = useCure()
  const patient = db.patients.find(p => p.id === appt.patientId)
  const [q, setQ] = useState('')
  const [items, setItems] = useState<RxItem[]>([])
  const [picked, setPicked] = useState<string[]>([])
  const [advice, setAdvice] = useState('')
  const [savedId, setSaved] = useState('')
  const saved = db.prescriptions.find(r => r.id === savedId)
  const found = q.trim()
    ? db.medicines
        .filter(m => `${m.name} ${m.generic}`.toLowerCase().includes(q.trim().toLowerCase()))
        .slice(0, 5)
    : []
  const edit = (n: number, patch: Partial<RxItem>) =>
    setItems(items.map((x, i) => (i === n ? { ...x, ...patch } : x)))
  const save = () => {
    const id = 'rx' + Date.now()
    update(
      d => ({
        prescriptions: [
          {
            id,
            patientId: appt.patientId,
            doctorId: appt.doctorId,
            date: today(),
            medicines: items.map(i => i.name).join(', '),
            advice,
            items,
            tests: picked
          },
          ...d.prescriptions
        ],
        labTests: [
          ...d.labTests,
          ...tests
            .filter(t => picked.includes(t[0]))
            .map(([test, price], n) => ({
              id: `${id}-${n}`,
              patientId: appt.patientId,
              test,
              price,
              status: 'Pending' as const
            }))
        ],
        appointments: d.appointments.map(a => (a.id === appt.id ? { ...a, status: 'Done' as const } : a))
      }),
      'Prescription saved'
    )
    setSaved(id)
  }
  return (
    <div className="space-y-4">
      <button onClick={onBack} className="text-primary">
        Back to queue
      </button>
      <h1 className="text-2xl font-extrabold">{appt.name ?? patient?.name}</h1>
      <section className="panel space-y-2 text-sm">
        <label className="block font-bold">
          Allergies
          <input
            className="field mt-1 font-normal"
            placeholder="None recorded"
            defaultValue={patient?.allergies}
            onBlur={e =>
              update(
                d => ({
                  patients: d.patients.map(p =>
                    p.id === appt.patientId ? { ...p, allergies: e.target.value } : p
                  )
                }),
                'Allergies updated'
              )
            }
          />
        </label>
        <h2 className="font-bold">Vitals</h2>
        {db.vitals
          .filter(v => v.patientId === appt.patientId)
          .slice(0, 3)
          .map(v => (
            <p key={v.id}>
              {v.at}: BP {v.bp}, pulse {v.pulse}, temp {v.temp}°F, SpO2 {v.spo2}%, sugar {v.sugar}
            </p>
          ))}
        <h2 className="font-bold">History</h2>
        {db.prescriptions
          .filter(r => r.patientId === appt.patientId)
          .map(r => (
            <p key={r.id}>
              {r.date}: {r.medicines}
            </p>
          ))}
        {db.admissions
          .filter(a => a.patientId === appt.patientId)
          .map(a => (
            <p key={a.id}>
              Admitted {a.since}, {a.unit}
            </p>
          ))}
        <h2 className="font-bold">Lab reports</h2>
        {db.labTests
          .filter(l => l.patientId === appt.patientId)
          .map(l => (
            <p key={l.id}>
              {l.test}: {l.result ?? l.status}
            </p>
          ))}
      </section>
      <SurgeryHistory patientId={appt.patientId} clinical />
      {saved ? (
        <RxSheet rx={saved} />
      ) : (
        <section className="panel space-y-3">
          <h2 className="font-bold">New prescription</h2>
          <input
            className="field"
            aria-label="Search medicine"
            placeholder="Search medicine or generic"
            value={q}
            onChange={e => setQ(e.target.value)}
          />
          {found.map(m => (
            <button
              key={m.id}
              className="block w-full rounded-lg p-2 text-left hover:bg-ice"
              onClick={() => {
                setItems([...items, { name: m.name, dose: '1+0+1', days: 7, meal: 'After meal' }])
                setQ('')
              }}
            >
              {m.name} ({m.generic})
            </button>
          ))}
          {items.map((i, n) => (
            <div key={n} className="flex flex-wrap items-center gap-2 border-t pt-2">
              <b className="w-40">{i.name}</b>
              <input
                aria-label="Dosage"
                className="field !w-24"
                value={i.dose}
                onChange={e => edit(n, { dose: e.target.value })}
              />
              <input
                aria-label="Days"
                type="number"
                min={1}
                className="field !w-20"
                value={i.days}
                onChange={e => edit(n, { days: +e.target.value })}
              />
              days
              <select
                aria-label="Meal timing"
                className="field !w-40"
                value={i.meal}
                onChange={e => edit(n, { meal: e.target.value })}
              >
                <option>Before meal</option>
                <option>After meal</option>
              </select>
              <button className="text-red-600" onClick={() => setItems(items.filter((_, x) => x !== n))}>
                Remove
              </button>
            </div>
          ))}
          <fieldset className="flex flex-wrap gap-3 text-sm">
            <legend className="font-bold">Recommended lab tests</legend>
            {tests.map(([t]) => (
              <label key={t}>
                <input
                  type="checkbox"
                  className="mr-1"
                  checked={picked.includes(t)}
                  onChange={() =>
                    setPicked(picked.includes(t) ? picked.filter(x => x !== t) : [...picked, t])
                  }
                />
                {t}
              </label>
            ))}
          </fieldset>
          <textarea
            className="field"
            aria-label="Advice"
            placeholder="Advice"
            value={advice}
            onChange={e => setAdvice(e.target.value)}
          />
          <button
            className="btn disabled:opacity-40"
            disabled={!items.length && !advice.trim() && !picked.length}
            onClick={save}
          >
            Save prescription
          </button>
        </section>
      )}
    </div>
  )
}
