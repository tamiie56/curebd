import { useCure } from '../context/CureContext'
import { addDays, today, usableUnits, BLOOD_GROUPS, LOW_STOCK } from '../utils'

const FULL = 12 // units at which a tile reads as full

export default function BloodGrid() {
  const { db } = useCure()
  const soon = addDays(today(), 7)
  return <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">{BLOOD_GROUPS.map(g => {
    const units = usableUnits(db.bloodStock, g)
    const expiring = db.bloodStock.filter(b => b.group === g && b.expiry >= today() && b.expiry <= soon).reduce((s, b) => s + b.units, 0)
    const expired = db.bloodStock.filter(b => b.group === g && b.expiry < today()).reduce((s, b) => s + b.units, 0)
    const low = units < LOW_STOCK
    return <li key={g} className={`relative overflow-hidden rounded-2xl rounded-t-md border-2 bg-white p-4 ${low ? 'border-red-500' : 'border-slate-200'}`}>
      {/* the tile fills like a blood bag as stock rises */}
      <div aria-hidden className="absolute inset-x-0 bottom-0 bg-red-100 transition-[height] duration-500" style={{ height: `${Math.min(100, units / FULL * 100)}%` }} />
      <div className="relative">
        <p className="text-3xl font-extrabold text-red-700">{g}</p>
        <p className="font-bold">{units} {units === 1 ? 'unit' : 'units'}</p>
        <p className={`text-xs ${low ? 'font-bold text-red-700' : 'text-slate-600'}`}>{units === 0 ? 'Out of stock' : low ? 'Low stock' : 'In stock'}</p>
        {expiring > 0 && <p className="text-xs font-bold text-amber-700">{expiring} expiring within 7 days</p>}
        {expired > 0 && <p className="text-xs text-slate-600">{expired} expired, not issuable</p>}
      </div></li>
  })}</ul>
}
