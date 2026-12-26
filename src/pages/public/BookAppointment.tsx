import { branchIdsFor } from '../../data/hospital'
import { useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useCure } from '../../context/CureContext'
import { slots, today } from '../../utils'
import { tk } from '../../components/ui'
import type { Appointment } from '../../types'
export default function BookAppointment() {
  const { db, user, book } = useCure()
  const pre = db.doctors.find(d => d.id === useSearchParams()[0].get('doctor'))
  const me = user?.role === 'PATIENT' ? user : null
  const [dep, setDep] = useState(pre?.specialty ?? '')
  const [br, setBr] = useState('')
  const [nm, setNm] = useState('')
  const [docId, setDoc] = useState(pre?.id ?? '')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [name, setName] = useState(me?.name ?? '')
  const [phone, setPhone] = useState(me?.phone ?? '')
  const [video, setVideo] = useState(false)
  const [done, setDone] = useState<Appointment | null>(null)
  const [error, setError] = useState('')
  const doc = db.doctors.find(d => d.id === docId)
  const free = doc ? slots(doc, date, db.appointments) : []
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!free.includes(time)) return setError('Choose an available time slot.')
    const a = book({
      doctorId: docId,
      date,
      time,
      name: name.trim(),
      phone,
      mode: video ? 'video' : undefined
    })
    if (a) setDone(a)
    else setError('That slot was just taken. Choose another.')
  }
  if (done && doc)
    return (
      <main className="mx-auto max-w-md px-4 py-10 pb-24">
        <div id="slip" className="panel space-y-2">
          <h1 className="text-xl font-extrabold">CureBD appointment slip</h1>
          <p className="text-5xl font-extrabold text-primary">Token {done.token}</p>
          {[
            ['Patient', done.name],
            ['Phone', done.phone],
            ['Doctor', doc.name],
            ['Department', doc.specialty],
            ['Date', done.date],
            ['Time', done.time],
            ['Visit', done.mode === 'video' ? 'Video consultation' : 'In chamber'],
            ['Fee', tk(doc.fee)],
            ['Reference', done.id.toUpperCase()]
          ].map(([k, v]) => (
            <p key={k} className="flex justify-between gap-4 border-t pt-2">
              <span className="text-slate-500">{k}</span>
              <b>{v}</b>
            </p>
          ))}
        </div>
        <div className="mt-4 flex gap-3">
          <button className="btn" onClick={() => window.print()}>
            Print slip
          </button>
          <button
            onClick={() => {
              setDone(null)
              setTime('')
            }}
          >
            Book another
          </button>
        </div>
      </main>
    )
  return (
    <main className="mx-auto max-w-xl px-4 py-10 pb-24">
      <h1 className="mb-5 text-3xl font-extrabold">Book an appointment</h1>
      <form onSubmit={submit} className="panel space-y-4">
        <fieldset className="flex gap-5 text-sm font-bold">
          <legend className="sr-only">Visit type</legend>
          {['In-person chamber', 'Video Consultation'].map((n, i) => (
            <label key={n} className="flex gap-2">
              <input type="radio" name="mode" checked={video === !!i} onChange={() => setVideo(!!i)} />
              {n}
            </label>
          ))}
        </fieldset>
        {video && !me && (
          <p className="text-sm text-slate-500">Sign in as a patient first so you can join the call.</p>
        )}
        <select
          required
          aria-label="Department"
          className="field"
          value={dep}
          onChange={e => {
            setDep(e.target.value)
            setDoc('')
            setTime('')
          }}
        >
          <option value="">Select department</option>
          {[...new Set(db.doctors.map(d => d.specialty))].map(s => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <select
          aria-label="Branch"
          className="field"
          value={br}
          onChange={e => {
            setBr(e.target.value)
            setDoc('')
            setTime('')
          }}
        >
          <option value="">All branches</option>
          {db.branches.map(b => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>
        <input
          aria-label="Doctor name"
          placeholder="Search doctor name"
          className="field"
          value={nm}
          onChange={e => {
            setNm(e.target.value)
            setDoc('')
            setTime('')
          }}
        />
        <select
          required
          aria-label="Doctor"
          className="field"
          value={docId}
          onChange={e => {
            setDoc(e.target.value)
            setTime('')
          }}
        >
          <option value="">Select doctor</option>
          {db.doctors
            .filter(
              (d, i) =>
                d.specialty === dep &&
                (!br || branchIdsFor(d, i).includes(br)) &&
                d.name.toLowerCase().includes(nm.trim().toLowerCase())
            )
            .map(d => (
              <option key={d.id} value={d.id}>
                {d.name} ({tk(d.fee)})
              </option>
            ))}
        </select>
        {doc && <p className="text-sm text-slate-500">{doc.chamber}</p>}
        <input
          required
          aria-label="Date"
          type="date"
          min={today()}
          className="field"
          value={date}
          onChange={e => {
            setDate(e.target.value)
            setTime('')
          }}
        />
        {doc &&
          date &&
          (free.length ? (
            <div className="flex flex-wrap gap-2">
              {free.map(t => (
                <button
                  type="button"
                  key={t}
                  aria-pressed={t === time}
                  onClick={() => {
                    setTime(t)
                    setError('')
                  }}
                  className={`rounded-lg border px-3 py-1.5 text-sm ${t === time ? 'border-primary bg-primary text-white' : ''}`}
                >
                  {t}
                </button>
              ))}
            </div>
          ) : (
            <p className="text-sm text-red-600">No slots on this day. Try another date.</p>
          ))}
        <input
          required
          className="field"
          placeholder="Patient name"
          value={name}
          onChange={e => setName(e.target.value)}
        />
        <input
          required
          type="tel"
          pattern="01[3-9][0-9]{8}"
          title="11-digit mobile number"
          className="field"
          placeholder="Mobile (01XXXXXXXXX)"
          value={phone}
          onChange={e => setPhone(e.target.value)}
        />
        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}
        <button className="btn w-full">Confirm booking</button>
      </form>
    </main>
  )
}
