import { useState, type FormEvent } from 'react'
import { useCure } from '../context/CureContext'
import { addDays, today } from '../utils'
import { onLeave } from './hr'

export default function MyDuty() {
  const { db, user, update } = useCure()
  const [from, setFrom] = useState(today())
  const apply = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>
    update(
      d => ({
        leaves: [
          {
            id: `lv${Date.now()}`,
            userId: user!.id,
            from,
            to: f.to,
            reason: f.reason,
            status: 'Pending' as const
          },
          ...d.leaves
        ]
      }),
      'Leave requested'
    )
    e.currentTarget.reset()
  }
  return (
    <div className="grid items-start gap-4 lg:grid-cols-3">
      <h1 className="text-2xl font-extrabold lg:col-span-3">My duty</h1>
      <section className="panel text-sm">
        <h2 className="font-bold">Next 7 days</h2>
        {Array.from({ length: 7 }, (_, i) => addDays(today(), i)).map(d => (
          <p key={d} className="flex justify-between border-t py-1">
            <span>{d}</span>
            <b>{onLeave(db, user!.id, d) ? 'On leave' : (db.roster[`${d}|${user!.id}`] ?? 'Off')}</b>
          </p>
        ))}
      </section>
      <form onSubmit={apply} className="panel space-y-2">
        <h2 className="font-bold">Apply for leave</h2>
        <label className="block text-sm">
          From
          <input
            required
            type="date"
            min={today()}
            value={from}
            onChange={e => setFrom(e.target.value)}
            className="field"
          />
        </label>
        <label className="block text-sm">
          To
          <input required name="to" type="date" min={from} className="field" />
        </label>
        <input required name="reason" aria-label="Reason" placeholder="Reason" className="field" />
        <button className="btn">Send request</button>
      </form>
      <section className="panel text-sm">
        <h2 className="font-bold">My requests</h2>
        {db.leaves
          .filter(l => l.userId === user!.id)
          .map(l => (
            <p key={l.id} className="border-t py-1">
              {l.from} to {l.to}: <b>{l.status}</b>
            </p>
          ))}
      </section>
    </div>
  )
}
