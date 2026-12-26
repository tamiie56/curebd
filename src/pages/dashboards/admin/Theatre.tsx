import { useState, type FormEvent } from 'react'
import { useCure } from '../../../context/CureContext'
import { otClash, today, OT_ROOMS, PRE_OP } from '../../../utils'
import type { Surgery, SurgeryStatus } from '../../../types'

const tone: Record<SurgeryStatus, string> = {
  SCHEDULED: 'bg-sky-100 text-sky-900',
  IN_PROGRESS: 'bg-red-100 text-red-900',
  COMPLETED: 'bg-green-100 text-green-900',
  POSTPONED: 'bg-amber-100 text-amber-900'
}
const read = (e: FormEvent<HTMLFormElement>) => {
  e.preventDefault()
  return Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>
}

function SurgeryCard({ s }: { s: Surgery }) {
  const { db, update } = useCure()
  const [error, setError] = useState('')
  const patient = db.patients.find(p => p.id === s.patientId)
  const ready = PRE_OP.every(c => s.checklist.includes(c))
  const patch = (change: Partial<Surgery>, message: string) =>
    update(d => ({ surgeries: d.surgeries.map(x => (x.id === s.id ? { ...x, ...change } : x)) }), message)
  const reschedule = (e: FormEvent<HTMLFormElement>) => {
    const f = read(e)
    // fasting has to be confirmed again for the new slot
    const next: Surgery = {
      ...s,
      date: f.date,
      time: f.time,
      room: f.room,
      status: 'SCHEDULED',
      checklist: s.checklist.filter(c => c !== 'Fasting confirmed')
    }
    const clash = otClash(next, db.surgeries)
    if (clash) return setError(clash)
    setError('')
    patch(next, `${s.procedure} rescheduled`)
  }
  return (
    <article className="panel space-y-3 text-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-base font-bold">{s.procedure}</h3>
          <p>
            {patient?.name ?? '-'}
            {patient?.blood && `, ${patient.blood}`}
          </p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-bold ${tone[s.status]}`}>{s.status}</span>
      </div>
      <p>
        {s.date} at {s.time}, {s.minutes} min, {s.room}
        <br />
        Surgeon: {db.doctors.find(d => d.id === s.surgeonId)?.name ?? '-'}. Anaesthetist: {s.anesthetist}.
      </p>
      {patient?.allergies && <p className="font-bold text-red-700">Allergy: {patient.allergies}</p>}
      {s.status === 'SCHEDULED' && (
        <>
          <fieldset>
            <legend className="font-bold">
              Pre-op checklist ({s.checklist.length}/{PRE_OP.length})
            </legend>
            {PRE_OP.map(c => (
              <label key={c} className="flex gap-2 py-0.5">
                <input
                  type="checkbox"
                  checked={s.checklist.includes(c)}
                  onChange={e =>
                    patch(
                      {
                        checklist: e.target.checked ? [...s.checklist, c] : s.checklist.filter(x => x !== c)
                      },
                      `Pre-op checklist updated: ${s.procedure}`
                    )
                  }
                />
                {c}
              </label>
            ))}
          </fieldset>
          <textarea
            aria-label="Pre-op note"
            placeholder="Pre-op note"
            className="field"
            defaultValue={s.preOpNote}
            onBlur={e =>
              e.target.value !== (s.preOpNote ?? '') &&
              patch({ preOpNote: e.target.value }, 'Pre-op note saved')
            }
          />
          <div className="flex flex-wrap items-center gap-3">
            <button
              className="btn disabled:opacity-40"
              disabled={!ready}
              onClick={() => patch({ status: 'IN_PROGRESS' }, `${s.procedure} started`)}
            >
              Start surgery
            </button>
            <button
              className="text-amber-700"
              onClick={() => patch({ status: 'POSTPONED' }, `${s.procedure} postponed`)}
            >
              Postpone
            </button>
            {!ready && <span className="text-slate-500">Finish the checklist to start.</span>}
          </div>
        </>
      )}
      {s.status !== 'SCHEDULED' && s.preOpNote && (
        <p>
          <b>Pre-op:</b> {s.preOpNote}
        </p>
      )}
      {s.status === 'IN_PROGRESS' && (
        <form
          className="space-y-2"
          onSubmit={e =>
            patch({ postOpNote: read(e).note.trim(), status: 'COMPLETED' }, `${s.procedure} completed`)
          }
        >
          <textarea
            required
            name="note"
            aria-label="Post-op note"
            placeholder="Post-op note: findings, condition, instructions"
            className="field"
          />
          <button className="btn">Save note and complete</button>
        </form>
      )}
      {s.status === 'COMPLETED' && (
        <p>
          <b>Post-op:</b> {s.postOpNote}
        </p>
      )}
      {s.status === 'POSTPONED' && (
        <form onSubmit={reschedule} className="flex flex-wrap gap-2">
          <input
            required
            type="date"
            name="date"
            min={today()}
            aria-label="New date"
            className="field !w-40"
          />
          <input required type="time" name="time" aria-label="New time" className="field !w-32" />
          <select name="room" aria-label="New room" className="field !w-28" defaultValue={s.room}>
            {OT_ROOMS.map(r => (
              <option key={r}>{r}</option>
            ))}
          </select>
          <button className="btn">Reschedule</button>
        </form>
      )}
      {error && (
        <p role="alert" className="text-red-600">
          {error}
        </p>
      )}
    </article>
  )
}

export default function Theatre() {
  const { db, update } = useCure()
  const [error, setError] = useState('')
  const [filter, setFilter] = useState<'ALL' | SurgeryStatus>('ALL')
  const schedule = (e: FormEvent<HTMLFormElement>) => {
    const f = read(e)
    const s: Surgery = {
      id: `ot${Date.now()}`,
      patientId: f.patientId,
      surgeonId: f.surgeonId,
      anesthetist: f.anesthetist.trim(),
      room: f.room,
      date: f.date,
      time: f.time,
      minutes: +f.minutes,
      procedure: f.procedure.trim(),
      status: 'SCHEDULED',
      checklist: []
    }
    const clash = otClash(s, db.surgeries)
    if (clash) return setError(clash)
    update(d => ({ surgeries: [...d.surgeries, s] }), `Surgery scheduled: ${s.procedure}`)
    setError('')
    e.currentTarget.reset()
  }
  const list = db.surgeries
    .filter(s => filter === 'ALL' || s.status === filter)
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold">Operation theatre</h1>
      <form onSubmit={schedule} className="panel grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
        <h2 className="font-bold sm:col-span-2 xl:col-span-4">Schedule a surgery</h2>
        <select required name="patientId" aria-label="Patient" className="field">
          <option value="">Patient</option>
          {db.patients.map(p => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        <input
          required
          name="procedure"
          aria-label="Procedure name"
          placeholder="Procedure name"
          className="field"
        />
        <select required name="surgeonId" aria-label="Surgeon" className="field">
          <option value="">Surgeon</option>
          {db.doctors.map(d => (
            <option key={d.id} value={d.id}>
              {d.name}, {d.specialty}
            </option>
          ))}
        </select>
        <input
          required
          name="anesthetist"
          aria-label="Anaesthetist"
          placeholder="Anaesthetist"
          list="anaesthetists"
          className="field"
        />
        <datalist id="anaesthetists">
          {[
            ...new Set(['Dr. Mehnaz Karim', 'Dr. Rezaul Islam', ...db.surgeries.map(s => s.anesthetist)])
          ].map(n => (
            <option key={n} value={n} />
          ))}
        </datalist>
        <select name="room" aria-label="OT room" className="field">
          {OT_ROOMS.map(r => (
            <option key={r}>{r}</option>
          ))}
        </select>
        <input required type="date" name="date" min={today()} aria-label="Date" className="field" />
        <input required type="time" name="time" aria-label="Start time" className="field" />
        <select name="minutes" aria-label="Expected duration" className="field" defaultValue="60">
          {[30, 60, 90, 120, 180, 240].map(m => (
            <option key={m} value={m}>
              {m} minutes
            </option>
          ))}
        </select>
        <button className="btn sm:col-span-2 xl:col-span-4">Schedule surgery</button>
        {error && (
          <p role="alert" className="text-sm text-red-600 sm:col-span-2 xl:col-span-4">
            {error}
          </p>
        )}
      </form>
      <div className="flex flex-wrap gap-2">
        {(['ALL', 'SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'POSTPONED'] as const).map(f => (
          <button
            key={f}
            aria-pressed={filter === f}
            onClick={() => setFilter(f)}
            className={`rounded-full px-4 py-1.5 text-sm ${filter === f ? 'bg-ink text-white' : 'bg-white'}`}
          >
            {f === 'ALL' ? 'All' : f.replace('_', ' ').toLowerCase()}
          </button>
        ))}
      </div>
      {!list.length && <p className="panel text-sm text-slate-500">No surgeries here.</p>}
      <div className={`grid items-start gap-4 ${list.length > 1 ? 'lg:grid-cols-2' : ''}`}>
        {list.map(s => (
          <SurgeryCard key={s.id} s={s} />
        ))}
      </div>
    </div>
  )
}
