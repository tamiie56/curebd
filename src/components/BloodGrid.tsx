import { useCure } from '../context/CureContext'
import { addDays, today, usableUnits, BLOOD_GROUPS, LOW_STOCK } from '../utils'

export default function BloodGrid() {
  const { db } = useCure()
  const soon = addDays(today(), 7)
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {BLOOD_GROUPS.map(g => {
        const units = usableUnits(db.bloodStock, g)
        const expiring = db.bloodStock
          .filter(b => b.group === g && b.expiry >= today() && b.expiry <= soon)
          .reduce((s, b) => s + b.units, 0)
        const expired = db.bloodStock
          .filter(b => b.group === g && b.expiry < today())
          .reduce((s, b) => s + b.units, 0)
        const low = units < LOW_STOCK
        return (
          <li
            key={g}
            className={`overflow-hidden rounded-md border bg-white ${low ? 'border-red-700' : 'border-slate-200'}`}
          >
            <p className="bg-red-800 px-4 py-2 text-2xl font-extrabold text-white">{g}</p>
            <div className="space-y-1 p-4">
              <p className="text-xl font-bold">
                {units} {units === 1 ? 'unit' : 'units'}
              </p>
              <p className={`text-sm font-bold ${low ? 'text-red-700' : 'text-green-700'}`}>
                {units === 0 ? 'Out of stock' : low ? 'Low stock' : 'In stock'}
              </p>
              {expiring > 0 && <p className="text-sm text-amber-700">{expiring} expiring within 7 days</p>}
              {expired > 0 && <p className="text-sm text-slate-600">{expired} expired, not issuable</p>}
            </div>
          </li>
        )
      })}
    </ul>
  )
}
