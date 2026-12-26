import { Link } from 'react-router-dom'
import { useCure } from '../../../context/CureContext'
import { tk } from '../../../components/ui'
import { advanceOf, dueOf } from '../../../billing'
import { BED_RATE, stayDays } from '../../../utils'

export default function Deposits() {
  const { db } = useCure()
  const rows = db.admissions
    .filter(a => !a.discharged)
    .map(a => {
      const bed = stayDays(a.since) * BED_RATE[a.type]
      const due = db.invoices.filter(i => i.patientId === a.patientId).reduce((s, i) => s + dueOf(db, i), 0)
      const deposit = advanceOf(db, a.patientId)
      return {
        a,
        bed,
        due,
        deposit,
        short: Math.max(0, bed + due - deposit),
        name: db.patients.find(p => p.id === a.patientId)?.name ?? '-'
      }
    })
  // discharged patients whose deposit was not used up or returned
  const left = db.patients.filter(p => advanceOf(db, p.id) > 0 && !rows.some(r => r.a.patientId === p.id))
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold">Admitted patients and deposits</h1>
      <div className="panel overflow-x-auto">
        <table className="w-full whitespace-nowrap text-left text-sm">
          <thead>
            <tr>
              {[
                'Patient',
                'Bed',
                'Days',
                'Bed charge so far',
                'Unpaid bills',
                'Advance',
                'Shortfall',
                ''
              ].map(h => (
                <th key={h} className="pb-2 pr-4 text-slate-500">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(r => (
              <tr key={r.a.id} className="border-t">
                <td className="py-2 pr-4 font-bold">{r.name}</td>
                <td>{r.a.unit}</td>
                <td>{stayDays(r.a.since)}</td>
                <td>{tk(r.bed)}</td>
                <td>{tk(r.due)}</td>
                <td>{tk(r.deposit)}</td>
                <td className={r.short ? 'font-bold text-red-600' : ''}>{tk(r.short)}</td>
                <td>
                  <Link className="text-primary" to="/accounts" state={{ patient: r.a.patientId }}>
                    Open bill
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <p className="py-2 text-sm">No patient is admitted.</p>}
      </div>
      {left.length > 0 && (
        <ul className="panel divide-y">
          <li className="pb-2 font-bold">Deposits held for patients no longer admitted</li>
          {left.map(p => (
            <li key={p.id} className="flex justify-between gap-3 py-2 text-sm">
              <span>
                {p.name}, {tk(advanceOf(db, p.id))}
              </span>
              <Link className="text-primary" to="/accounts" state={{ patient: p.id }}>
                Settle or refund
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
