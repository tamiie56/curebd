import { useCure } from '../../../context/CureContext'
import TransportForm from '../../../components/TransportForm'
import { timeOf } from '../../../utils'
import { WARD_BOYS } from './staff'
import type { Transport as Job } from '../../../types'

export default function Transport() {
  const { db, update } = useCure()
  const waiting = db.transports
    .filter(t => t.status === 'REQUESTED')
    .sort((a, b) => Number(b.urgent) - Number(a.urgent) || a.at.localeCompare(b.at))
  const moving = db.transports.filter(t => t.status === 'ASSIGNED')
  const done = db.transports.filter(t => t.status === 'DONE').slice(0, 10)
  const patch = (id: string, change: Partial<Job>, message: string) =>
    update(d => ({ transports: d.transports.map(t => (t.id === id ? { ...t, ...change } : t)) }), message)
  const info = (t: Job) => (
    <span>
      <b>{t.kind}</b> for {t.patient}
      {t.urgent && <b className="ml-2 text-red-600">Urgent</b>}
      <span className="block">
        {t.from} to {t.to}
      </span>
      <span className="block text-slate-500">
        Asked by {t.by} at {timeOf(t.at)}
      </span>
    </span>
  )
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold">Ward boy requests</h1>
      <TransportForm />
      <ul className="panel divide-y">
        <li className="pb-2 font-bold">Waiting ({waiting.length})</li>
        {waiting.map(t => (
          <li key={t.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
            {info(t)}
            <select
              aria-label={`Ward boy for ${t.patient}`}
              className="field !w-44"
              value=""
              onChange={e =>
                patch(
                  t.id,
                  { porter: e.target.value, status: 'ASSIGNED' },
                  `${e.target.value} assigned to ${t.patient}`
                )
              }
            >
              <option value="">Assign ward boy</option>
              {WARD_BOYS.map(w => (
                <option key={w} disabled={moving.some(m => m.porter === w)}>
                  {w}
                </option>
              ))}
            </select>
          </li>
        ))}
      </ul>
      <ul className="panel divide-y">
        <li className="pb-2 font-bold">On the way ({moving.length})</li>
        {moving.map(t => (
          <li key={t.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
            {info(t)}
            <span className="flex items-center gap-3">
              {t.porter}
              <button
                className="btn"
                onClick={() =>
                  patch(
                    t.id,
                    { status: 'DONE', doneAt: new Date().toISOString() },
                    `${t.patient} moved to ${t.to}`
                  )
                }
              >
                Done
              </button>
            </span>
          </li>
        ))}
      </ul>
      <ul className="panel divide-y">
        <li className="pb-2 font-bold">Recently completed</li>
        {done.map(t => (
          <li key={t.id} className="py-2 text-sm">
            {t.patient}, {t.from} to {t.to}, {t.porter}
            {t.doneAt && `, ${timeOf(t.doneAt)}`}
          </li>
        ))}
      </ul>
    </div>
  )
}
