import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useCure } from '../../../context/CureContext'
import { Board } from '../../../components/ui'
import { today } from '../../../utils'
import Consult from './Consult'
import CallRoom from '../../../components/CallRoom'
import type { Appointment } from '../../../types'
export default function Doctor() {
  const { db, user, update } = useCure()
  const page = useLocation().pathname.split('/')[2]
  const [open, setOpen] = useState('')
  const me = db.doctors.find(d => d.id === user?.id)
  const mine = db.appointments.filter(a => a.doctorId === user?.id)
  const name = (a: Appointment) => a.name ?? db.patients.find(p => p.id === a.patientId)?.name ?? '-'
  const patch = (p: object, msg: string) =>
    update(d => ({ doctors: d.doctors.map(x => (x.id === user?.id ? { ...x, ...p } : x)) }), msg)
  if (page === 'schedule')
    return me ? (
      <div className="panel max-w-lg space-y-4">
        <h1 className="text-2xl font-extrabold">Chamber schedule</h1>
        <div className="flex flex-wrap gap-2">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d, i) => (
            <button
              key={d}
              aria-pressed={me.days.includes(i)}
              onClick={() =>
                patch(
                  { days: me.days.includes(i) ? me.days.filter(x => x !== i) : [...me.days, i] },
                  'Chamber days updated'
                )
              }
              className={`rounded-xl border px-3 py-2 text-sm ${me.days.includes(i) ? 'border-accent bg-accent/20 font-bold' : 'text-slate-500'}`}
            >
              {d} {me.days.includes(i) ? 'On' : 'Off'}
            </button>
          ))}
        </div>
        {(['from', 'to'] as const).map(k => (
          <label key={k} className="block text-sm">
            {k === 'from' ? 'Opens at' : 'Closes at'}
            <select
              className="field"
              value={me[k]}
              onChange={e => {
                const v = +e.target.value
                if (k === 'from' ? v < me.to : v > me.from) patch({ [k]: v }, 'Chamber hours updated')
              }}
            >
              {Array.from({ length: 24 }, (_, h) => (
                <option key={h} value={h}>
                  {h}:00
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
    ) : (
      <p>No chamber profile found.</p>
    )
  const current = mine.find(a => a.id === open)
  if (current?.mode === 'video')
    return (
      <CallRoom key={current.id} apptId={current.id} peer={name(current)} onEnd={() => setOpen('')}>
        <Consult appt={current} onBack={() => setOpen('')} />
      </CallRoom>
    )
  if (current) return <Consult key={current.id} appt={current} onBack={() => setOpen('')} />
  const start = (a: Appointment) => {
    if (a.status !== 'Done')
      update(
        d => ({
          appointments: d.appointments.map(x =>
            x.id === a.id ? { ...x, status: 'In Consultation' as const } : x
          ),
          calls: { ...d.calls, [a.doctorId]: a.id }
        }),
        'Consultation started'
      )
    setOpen(a.id)
  }
  const row = (a: Appointment) => (
    <li key={a.id} className="flex justify-between gap-2 py-2 text-sm">
      <span>
        <b>{name(a)}</b>
        <br />
        {a.date}, {a.time}
        {a.mode === 'video' && ', video'}
      </span>
      <button className="text-primary" onClick={() => start(a)}>
        {a.status === 'Done' ? 'View' : 'Consult'}
      </button>
    </li>
  )
  const now = mine.filter(a => a.date === today())
  const alerts = db.alerts.filter(a => a.doctorId === user?.id && !a.seen)
  const reports = db.labTests.filter(l => l.status === 'Ready' && mine.some(a => a.patientId === l.patientId))
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold">Today’s patients</h1>
      {alerts.map(a => (
        <div
          key={a.id}
          role="alert"
          className="flex justify-between gap-3 rounded-2xl border border-red-300 bg-red-50 p-4"
        >
          <span>
            {a.at}: {a.text}
          </span>
          <button
            className="font-bold"
            onClick={() =>
              update(
                d => ({ alerts: d.alerts.map(x => (x.id === a.id ? { ...x, seen: true } : x)) }),
                'Alert acknowledged'
              )
            }
          >
            Acknowledge
          </button>
        </div>
      ))}
      <div className="grid gap-3 lg:grid-cols-3">
        {(
          [
            ['Waiting', 'Checked-in'],
            ['In Consultation', 'In Consultation'],
            ['Completed', 'Done']
          ] as const
        ).map(([title, s]) => (
          <section key={s} className="panel">
            <h2 className="font-bold">{title}</h2>
            <ul className="divide-y">{now.filter(a => a.status === s).map(row)}</ul>
          </section>
        ))}
      </div>
      <section className="panel">
        <h2 className="font-bold">Upcoming and not yet checked in</h2>
        <ul className="divide-y">
          {mine
            .filter(a => a.date >= today() && (a.status === 'Pending' || a.status === 'Confirmed'))
            .sort((a, b) => a.date.localeCompare(b.date))
            .map(row)}
        </ul>
      </section>
      <Board
        title="Patient lab reports"
        stats={[['Ready', reports.length]]}
        head={['Patient', 'Test', 'Result']}
        rows={reports.map(l => [
          db.patients.find(p => p.id === l.patientId)?.name ?? '-',
          l.test,
          l.result ?? '-'
        ])}
      />
    </div>
  )
}
