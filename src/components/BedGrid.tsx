import { useCure } from '../context/CureContext'
import type { Bed } from '../types'
const color = { Available: 'border-green-300 bg-green-50', Occupied: 'border-red-300 bg-red-50', Dirty: 'border-amber-300 bg-amber-100', Cleaning: 'border-amber-300 bg-amber-50', Reserved: 'border-sky-300 bg-sky-50' }
export default function BedGrid() {
  const { db, update } = useCure()
  return <div className="space-y-5">{(['General Ward', 'Cabin', 'ICU', 'Emergency'] as const).map(type => <section key={type}><h2 className="mb-2 font-bold">{type}</h2>
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{db.beds.filter(b => b.type === type).map(b => {
      const a = db.admissions.find(x => x.unit === b.id && !x.discharged)
      const er = db.erCases.find(c => c.bed === b.id && c.status === 'IN_TREATMENT')
      const occupant = db.patients.find(p => p.id === (a ?? er)?.patientId)?.name
      return <div key={b.id} className={`rounded-xl border p-3 text-sm ${color[b.status]}`}><b>{b.id}</b>
        {a || er ? <p>Occupied: {occupant}</p> :
          <select aria-label={`Status of ${b.id}`} className="mt-1 w-full rounded bg-white p-1" value={b.status} onChange={e => update(d => ({ beds: d.beds.map(x => x.id === b.id ? { ...x, status: e.target.value as Bed['status'] } : x) }), `${b.id} marked ${e.target.value}`)}>
            {Object.keys(color).filter(s => s !== 'Occupied' || b.status === s).map(s => <option key={s}>{s}</option>)}</select>}</div>
    })}</div></section>)}</div>
}
