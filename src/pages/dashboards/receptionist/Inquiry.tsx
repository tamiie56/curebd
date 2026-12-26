import { useState } from 'react'
import { useCure } from '../../../context/CureContext'
import { onLeave } from '../../../components/hr'
import TransportForm from '../../../components/TransportForm'
import { roomLabel, roomOf, today } from '../../../utils'
import type { Doctor } from '../../../types'

export default function Inquiry() {
  const { db, update } = useCure()
  const [q, setQ] = useState('')
  const term = q.trim().toLowerCase()
  const found =
    term.length < 2
      ? []
      : db.patients
          .filter(p => `${p.name} ${p.phone} ${p.nid} ${p.regNo}`.toLowerCase().includes(term))
          .slice(0, 8)
  const where = (id: string) => {
    const adm = db.admissions.find(a => a.patientId === id && !a.discharged)
    if (adm) return `Admitted in ${adm.unit} since ${adm.since}`
    const er = db.erCases.find(
      c => c.patientId === id && (c.status === 'WAITING' || c.status === 'IN_TREATMENT')
    )
    if (er) return er.bed ? `In Emergency, ${er.bed}` : 'Waiting at Emergency'
    const visit = db.appointments.find(
      a => a.patientId === id && a.date === today() && a.status !== 'Cancelled'
    )
    if (visit) {
      const doc = db.doctors.find(d => d.id === visit.doctorId)
      return `Today with ${doc?.name}, ${doc && roomLabel(doc)}, ${visit.token ? `token ${visit.token}` : 'token pending'} (${visit.status})`
    }
    return 'Not in the hospital today'
  }
  const now = new Date(),
    hour = now.getHours() + now.getMinutes() / 60
  const duty = (d: Doctor) =>
    onLeave(db, d.id, today())
      ? { rank: 3, text: 'On leave' }
      : !d.days.includes(now.getDay())
        ? { rank: 3, text: 'Not sitting today' }
        : hour < d.from
          ? { rank: 1, text: `Starts at ${d.from}:00` }
          : hour >= d.to
            ? { rank: 2, text: 'Finished for today' }
            : { rank: 0, text: `On duty until ${d.to}:00` }
  const beds = (['General Ward', 'Cabin', 'ICU', 'Emergency'] as const).map(type => {
    const all = db.beds.filter(b => b.type === type)
    return {
      type,
      all: all.length,
      free: all.filter(b => b.status === 'Available'),
      turning: all.filter(b => b.status === 'Dirty' || b.status === 'Cleaning').length
    }
  })
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold">Inquiry</h1>
      <section className="panel">
        <h2 className="font-bold">Find a patient</h2>
        <input
          aria-label="Find a patient"
          placeholder="Name, phone, NID or registration number"
          className="field my-2"
          value={q}
          onChange={e => setQ(e.target.value)}
        />
        {found.map(p => (
          <p key={p.id} className="border-t py-2 text-sm">
            <b>{p.name}</b> {p.phone}
            <br />
            {where(p.id)}
          </p>
        ))}
        {term.length >= 2 && !found.length && <p className="text-sm">No patient matches.</p>}
      </section>
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="Bed availability">
        {beds.map(b => (
          <div key={b.type} className="panel">
            <h2 className="text-sm text-slate-500">{b.type}</h2>
            <p className="text-2xl font-extrabold">
              {b.free.length} of {b.all} free
            </p>
            <p className="text-sm">{b.free.map(x => x.id).join(', ') || 'None free'}</p>
            {b.turning > 0 && <p className="text-sm text-amber-700">{b.turning} being cleaned soon</p>}
          </div>
        ))}
      </section>
      <section className="panel">
        <h2 className="font-bold">Doctor directory, right now</h2>
        <ul className="divide-y">
          {[...db.doctors]
            .sort((a, b) => duty(a).rank - duty(b).rank)
            .map(d => {
              const s = duty(d)
              return (
                <li key={d.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                  <span>
                    <b>{d.name}</b>, {d.specialty}
                    <span className={`block ${s.rank === 0 ? 'font-bold text-green-800' : 'text-slate-500'}`}>
                      {s.text}
                    </span>
                  </span>
                  <span className="flex items-center gap-2">
                    {roomLabel(d)}
                    <span className="text-slate-500">Room</span>
                    <input
                      aria-label={`Room number of ${d.name}`}
                      key={roomOf(d)}
                      defaultValue={roomOf(d)}
                      maxLength={4}
                      className="w-16 rounded-lg border bg-white px-2 py-1"
                      onBlur={e => {
                        const room = e.target.value.trim()
                        if (room !== roomOf(d))
                          update(
                            x => ({ doctors: x.doctors.map(y => (y.id === d.id ? { ...y, room } : y)) }),
                            `${d.name} moved to room ${room}`
                          )
                      }}
                    />
                  </span>
                </li>
              )
            })}
        </ul>
      </section>
      <TransportForm />
    </div>
  )
}
