import { useState } from 'react'
import { useCure } from '../../../context/CureContext'
import CallRoom from '../../../components/CallRoom'
import { printCard, slots, today } from '../../../utils'
export default function Appointments() {
  const { db, user, update } = useCure()
  const [moving, setMoving] = useState('')
  const [date, setDate] = useState('')
  const [call, setCall] = useState('')
  const live = db.appointments.find(a => a.id === call)
  if (live)
    return (
      <CallRoom
        apptId={live.id}
        peer={db.doctors.find(d => d.id === live.doctorId)?.name ?? 'Doctor'}
        onEnd={() => setCall('')}
      />
    )
  const mine = db.appointments
    .filter(a => a.patientId === user?.id)
    .sort((a, b) => b.date.localeCompare(a.date))
  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-extrabold">My appointments</h1>
      {!mine.length && <p className="panel">No appointments yet.</p>}
      {mine.map(a => {
        const doc = db.doctors.find(d => d.id === a.doctorId)
        const open = a.date >= today() && (a.status === 'Pending' || a.status === 'Confirmed')
        return (
          <article key={a.id} className="panel space-y-1">
            <p className="text-xl font-extrabold text-primary">
              {a.token ? `Token ${a.token}` : 'Token pending'}
            </p>
            <p className="font-bold">{doc?.name ?? 'Doctor unavailable'}</p>
            <p className="text-sm">
              {doc?.specialty}, {a.date}, {a.time}
            </p>
            <p className="text-sm">
              Patient: {a.name ?? user?.name}. Status: {a.status}
            </p>
            <div className="flex flex-wrap gap-4 pt-2 text-sm font-bold print:hidden">
              <button onClick={printCard}>Print slip</button>
              {a.mode === 'video' && a.status !== 'Done' && a.status !== 'Cancelled' && (
                <button className="btn" onClick={() => setCall(a.id)}>
                  Join video call
                </button>
              )}
              {open && (
                <>
                  <button
                    className="text-primary"
                    onClick={() => {
                      setMoving(moving === a.id ? '' : a.id)
                      setDate('')
                    }}
                  >
                    Reschedule
                  </button>
                  <button
                    className="text-red-600"
                    onClick={() =>
                      confirm('Cancel this appointment?') &&
                      update(
                        d => ({
                          appointments: d.appointments.map(x =>
                            x.id === a.id ? { ...x, status: 'Cancelled' as const } : x
                          )
                        }),
                        'Appointment cancelled'
                      )
                    }
                  >
                    Cancel
                  </button>
                </>
              )}
            </div>
            {open && moving === a.id && doc && (
              <div className="space-y-2 print:hidden">
                <input
                  type="date"
                  aria-label="New date"
                  min={today()}
                  className="field"
                  value={date}
                  onChange={e => setDate(e.target.value)}
                />
                <div className="flex flex-wrap gap-2">
                  {slots(doc, date, db.appointments).map(time => (
                    <button
                      key={time}
                      className="rounded-lg border px-3 py-1 text-sm"
                      onClick={() => {
                        update(
                          d => ({
                            appointments: d.appointments.map(x =>
                              x.id === a.id
                                ? {
                                    ...x,
                                    date,
                                    time,
                                    status: 'Pending' as const,
                                    token:
                                      date === a.date
                                        ? a.token
                                        : Math.max(
                                            0,
                                            ...d.appointments
                                              .filter(y => y.doctorId === a.doctorId && y.date === date)
                                              .map(y => y.token ?? 0)
                                          ) + 1
                                  }
                                : x
                            )
                          }),
                          'Appointment rescheduled'
                        )
                        setMoving('')
                      }}
                    >
                      {time}
                    </button>
                  ))}
                </div>
                {date && !slots(doc, date, db.appointments).length && (
                  <p className="text-sm text-red-600">No slots on this day.</p>
                )}
              </div>
            )}
          </article>
        )
      })}
    </div>
  )
}
