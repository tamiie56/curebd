import { Link } from 'react-router-dom'
import { useCure } from '../../../context/CureContext'
import { tk } from '../../../components/ui'
import { collected, dueOf, isoOf } from '../../../billing'
import { today } from '../../../utils'

export default function Dues() {
  const { db } = useCure()
  const rows = db.invoices
    .filter(i => dueOf(db, i) > 0)
    .map(i => ({
      i,
      due: dueOf(db, i),
      age: i.date ? Math.max(0, Math.round((Date.parse(today()) - Date.parse(isoOf(i.date))) / 864e5)) : null
    }))
    .sort((a, b) => (b.age ?? 0) - (a.age ?? 0))
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold">Due collection</h1>
      <p className="panel">
        <b className="text-2xl">{tk(rows.reduce((s, r) => s + r.due, 0))}</b> due on {rows.length} bill(s)
      </p>
      <ul className="panel divide-y">
        {!rows.length && <li className="text-sm">Nothing is due.</li>}
        {rows.map(({ i, due, age }) => {
          const p = db.patients.find(x => x.id === i.patientId)
          return (
            <li key={i.id} className="flex flex-wrap justify-between gap-3 py-3 text-sm">
              <span>
                <b>{p?.name ?? 'Guest'}</b>{' '}
                {p?.phone && (
                  <a className="text-primary" href={`tel:${p.phone}`}>
                    {p.phone}
                  </a>
                )}
                <span className="block text-slate-500">
                  {i.id}, {i.title}
                  {age != null && `, ${age === 0 ? 'today' : `${age} day(s) old`}`}
                  {collected(db, i) > 0 && `, partly paid ${tk(collected(db, i))}`}
                </span>
              </span>
              <span className="flex items-center gap-3">
                <b>{tk(due)}</b>
                <Link className="btn" to="/accounts" state={{ patient: i.patientId }}>
                  Collect
                </Link>
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
