import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Tv } from 'lucide-react'
import { useCure } from '../../../context/CureContext'
import { canCheckIn, cancel, checkIn } from '../../../frontdesk'
import { formData, nextToken, roomLabel, slots, today } from '../../../utils'
import type { Appointment } from '../../../types'

/** Booking desk: walk-ins, phone bookings, today's serial list. */
export default function Desk() {
  const { db, book, update } = useCure()
  const [source, setSource] = useState<'Walk-in' | 'Phone'>('Walk-in')
  const [patientId, setPatientId] = useState('')
  const [doctorId, setDoctorId] = useState('')
  const [date, setDate] = useState(today())
  const [list, setList] = useState(today())
  const [only, setOnly] = useState('')
  const [slip, setSlip] = useState('')
  const [moving, setMoving] = useState('')
  const [error, setError] = useState('')
  const known = db.patients.find(p => p.id === patientId)
  const doctor = db.doctors.find(d => d.id === doctorId)
  const name = (a: Appointment) => a.name ?? db.patients.find(p => p.id === a.patientId)?.name ?? '-'
  const bookingDate = source === 'Walk-in' ? today() : date
  const sits = (id: string) =>
    db.doctors.find(d => d.id === id)!.days.includes(new Date(bookingDate + 'T00:00').getDay())
  const free = doctor ? slots(doctor, bookingDate, db.appointments) : []

  const submit = (e: FormEvent<HTMLFormElement>) => {
    const f = formData(e),
      form = e.currentTarget
    if (!doctor) return
    // walk-ins who arrive after the last slot still get a serial
    const time =
      source === 'Walk-in' ? (free[0] ?? `Walk-in ${nextToken(db.appointments, doctorId, today())}`) : f.time
    const patientName = known?.name ?? f.name,
      phone = known?.phone ?? f.phone
    const a = book({
      doctorId,
      date: bookingDate,
      time,
      name: patientName,
      phone,
      source,
      patientId: known?.id
    })
    if (!a) return setError('That slot was just taken. Choose another.')
    if (source === 'Walk-in') update(d => checkIn(d, a.id), `Walk-in checked in: ${patientName}`)
    setError('')
    setSlip(a.id)
    setList(bookingDate)
    setPatientId('')
    form.reset()
  }
  const reschedule = (e: FormEvent<HTMLFormElement>, a: Appointment) => {
    const f = formData(e)
    update(
      d => ({
        appointments: d.appointments.map(x =>
          x.id === a.id
            ? {
                ...x,
                date: f.date,
                time: f.time,
                status: 'Confirmed' as const,
                token: nextToken(
                  d.appointments.filter(y => y.id !== a.id),
                  a.doctorId,
                  f.date
                )
              }
            : x
        ),
        // an unpaid fee raised at check-in is raised again on the new day
        invoices: d.invoices.filter(i => i.apptId !== a.id || d.payments.some(p => p.invoiceId === i.id))
      }),
      `Rescheduled ${name(a)} to ${f.date}`
    )
    setMoving('')
    setSlip(a.id)
    setList(f.date)
  }
  const shown = db.appointments
    .filter(a => a.date === list && (!only || a.doctorId === only))
    .sort((a, b) => a.doctorId.localeCompare(b.doctorId) || (a.token ?? 999) - (b.token ?? 999))
  const printed = db.appointments.find(a => a.id === slip)
  const printedDoc = db.doctors.find(d => d.id === printed?.doctorId)

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <h1 className="text-2xl font-extrabold">Front desk</h1>
        <Link to="/display/queue" target="_blank" className="btn flex items-center gap-2 !bg-ink">
          <Tv size={16} />
          Open TV queue screen
        </Link>
      </div>
      {printed && printedDoc && (
        <div className="max-w-sm">
          <article id="slip" className="panel thermal space-y-1 text-center">
            <p className="font-extrabold">CureBD</p>
            <p>Doctor serial</p>
            <p className="text-5xl font-extrabold">{printed.token ?? '-'}</p>
            <p>
              <b>{name(printed)}</b>
            </p>
            <p>
              {printedDoc.name}, {printedDoc.specialty}
            </p>
            <p>{roomLabel(printedDoc)}</p>
            <p>
              {printed.date}, {printed.time}
            </p>
            <p>
              Fee ৳{printedDoc.fee}
              {printed.status === 'Cancelled' && ' (cancelled)'}
            </p>
          </article>
          <div className="mt-2 flex gap-3 print:hidden">
            <button className="btn" onClick={() => window.print()}>
              Print serial
            </button>
            <button onClick={() => setSlip('')}>Close</button>
          </div>
        </div>
      )}

      <form onSubmit={submit} className="panel grid gap-2 sm:grid-cols-4 print:hidden">
        <fieldset className="flex gap-5 text-sm font-bold sm:col-span-4">
          <legend className="sr-only">Booking type</legend>
          {(['Walk-in', 'Phone'] as const).map(s => (
            <label key={s} className="flex gap-2">
              <input
                type="radio"
                checked={source === s}
                onChange={() => {
                  setSource(s)
                  setError('')
                }}
              />
              {s === 'Walk-in' ? 'Walk-in (check in now)' : 'Phone appointment'}
            </label>
          ))}
        </fieldset>
        <select
          aria-label="Registered patient"
          className="field sm:col-span-2"
          value={patientId}
          onChange={e => setPatientId(e.target.value)}
        >
          <option value="">New patient</option>
          {db.patients
            .filter(p => p.phone)
            .map(p => (
              <option key={p.id} value={p.id}>
                {p.name}, {p.phone}
              </option>
            ))}
        </select>
        {known ? (
          <p className="self-center text-sm sm:col-span-2">
            {known.regNo ?? 'Record linked'}
            {known.blood && `, ${known.blood}`}
          </p>
        ) : (
          <>
            <input
              required
              name="name"
              aria-label="Patient name"
              placeholder="Patient name"
              className="field"
            />
            <input
              required
              name="phone"
              type="tel"
              pattern="01[3-9][0-9]{8}"
              title="11-digit mobile number"
              aria-label="Mobile"
              placeholder="01XXXXXXXXX"
              className="field"
            />
          </>
        )}
        <select
          required
          aria-label="Doctor"
          className="field sm:col-span-2"
          value={doctorId}
          onChange={e => setDoctorId(e.target.value)}
        >
          <option value="">Doctor</option>
          {db.doctors.map(d => (
            <option key={d.id} value={d.id} disabled={!sits(d.id)}>
              {d.name}, {d.specialty}
              {!sits(d.id) && ' (not sitting that day)'}
            </option>
          ))}
        </select>
        {source === 'Phone' && (
          <>
            <input
              required
              type="date"
              aria-label="Appointment date"
              min={today()}
              value={date}
              onChange={e => setDate(e.target.value)}
              className="field"
            />
            <select required name="time" aria-label="Time slot" className="field">
              <option value="">{doctor && !free.length ? 'No free slot' : 'Time'}</option>
              {free.map(t => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </>
        )}
        {doctor && !sits(doctor.id) && (
          <p className="text-sm text-red-600 sm:col-span-4">{doctor.name} does not sit on this day.</p>
        )}
        {error && (
          <p role="alert" className="text-sm text-red-600 sm:col-span-4">
            {error}
          </p>
        )}
        <button className="btn disabled:opacity-40 sm:col-span-4" disabled={!doctor || !sits(doctor.id)}>
          {source === 'Walk-in' ? 'Add walk-in and print serial' : 'Book appointment'}
        </button>
      </form>

      <div className="flex flex-wrap gap-2 print:hidden">
        <input
          type="date"
          aria-label="List date"
          className="field !w-48"
          value={list}
          onChange={e => e.target.value && setList(e.target.value)}
        />
        <select
          aria-label="Filter by doctor"
          className="field !w-56"
          value={only}
          onChange={e => setOnly(e.target.value)}
        >
          <option value="">All doctors</option>
          {db.doctors.map(d => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>
      </div>
      <ul className="panel divide-y print:hidden">
        {!shown.length && <li className="text-sm">No appointments on this date.</li>}
        {shown.map(a => {
          const doc = db.doctors.find(d => d.id === a.doctorId)
          const open = a.status === 'Pending' || a.status === 'Confirmed' || a.status === 'Checked-in'
          return (
            <li key={a.id} className="space-y-2 py-3 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span>
                  <b>{a.token ? `Token ${a.token}` : 'Token pending'}</b> {name(a)}, {doc?.name}, {a.time}
                  {a.source && ` (${a.source})`}
                  <span className="block text-slate-500">
                    {a.status}
                    {db.calls[a.doctorId] === a.id && a.status !== 'Done' && ', called to the room'}
                  </span>
                </span>
                <span className="flex flex-wrap items-center gap-3">
                  {canCheckIn(a) && (
                    <button
                      className="btn !py-1.5"
                      onClick={() => update(d => checkIn(d, a.id), `Checked in: ${name(a)}`)}
                    >
                      Check in
                    </button>
                  )}
                  {a.status === 'Checked-in' && a.date === today() && (
                    <button
                      className="btn !bg-accent !py-1.5 !text-ink"
                      onClick={() =>
                        update(
                          d => ({ calls: { ...d.calls, [a.doctorId]: a.id } }),
                          `Called token ${a.token}`
                        )
                      }
                    >
                      Call token
                    </button>
                  )}
                  {open && (
                    <>
                      <button className="text-primary" onClick={() => setMoving(moving === a.id ? '' : a.id)}>
                        Reschedule
                      </button>
                      <button
                        className="text-red-600"
                        onClick={() => {
                          if (
                            !confirm(
                              `Cancel ${name(a)}'s appointment?${db.invoices.some(i => i.apptId === a.id && db.payments.some(p => p.invoiceId === i.id)) ? ' The fee was paid: ask the cashier for a refund.' : ''}`
                            )
                          )
                            return
                          update(d => cancel(d, a.id), `Cancelled: ${name(a)}`)
                        }}
                      >
                        Cancel
                      </button>
                    </>
                  )}
                  <button
                    onClick={() => {
                      setSlip(a.id)
                      window.scrollTo(0, 0)
                    }}
                  >
                    Serial
                  </button>
                </span>
              </div>
              {moving === a.id && doc && <Reschedule doc={doc} appt={a} onSave={e => reschedule(e, a)} />}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function Reschedule({
  doc,
  appt,
  onSave
}: {
  doc: Parameters<typeof slots>[0]
  appt: Appointment
  onSave: (e: FormEvent<HTMLFormElement>) => void
}) {
  const { db } = useCure()
  const [date, setDate] = useState(appt.date < today() ? today() : appt.date)
  const free = slots(
    doc,
    date,
    db.appointments.filter(a => a.id !== appt.id)
  )
  return (
    <form onSubmit={onSave} className="flex flex-wrap gap-2">
      <input
        required
        name="date"
        type="date"
        min={today()}
        aria-label="New date"
        className="field !w-44"
        value={date}
        onChange={e => setDate(e.target.value)}
      />
      <select required name="time" aria-label="New time" className="field !w-44">
        <option value="">{free.length ? 'New time' : 'No free slot'}</option>
        {free.map(t => (
          <option key={t}>{t}</option>
        ))}
      </select>
      <button className="btn">Save new time</button>
    </form>
  )
}
