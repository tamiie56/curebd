import { QuickForm } from './office'
import { useCure } from '../context/CureContext'
import type { Bed } from '../types'
// status colour is only a thin edge and a dot, so the card stays white
const color = {
  Available: ['border-l-green-600', 'bg-green-600'],
  Occupied: ['border-l-red-600', 'bg-red-600'],
  Dirty: ['border-l-amber-700', 'bg-amber-700'],
  Cleaning: ['border-l-amber-500', 'bg-amber-500'],
  Reserved: ['border-l-sky-600', 'bg-sky-600']
}
// type, rate, billing unit
const rates: [string, number, string][] = [
  ['NICU', 800, 'hour'],
  ['PICU', 700, 'hour'],
  ['Dialysis / Day care', 3500, 'session']
]
function UnitBilling() {
  const { db, update, bill } = useCure()
  return (
    <QuickForm
      action="Add to patient bill"
      fields={[
        ['patientId', 'Patient', db.patients.map(p => [p.id, `${p.name}, ${p.regNo}`])],
        ['unit', 'Critical unit', rates.map(([t, r, u]) => [t, `${t}, ৳${r} per ${u}`])],
        ['count', 'Hours or sessions', 'number']
      ]}
      onSave={v => {
        const [type, rate, unit] = rates.find(r => r[0] === v.unit)!,
          count = +v.count
        update(
          d => ({ invoices: bill(d, v.patientId, `${type}: ${count} ${unit}(s)`, rate * count) }),
          `${type} charge added`
        )
      }}
    />
  )
}
export default function BedGrid() {
  const { db, update } = useCure()
  return (
    <div className="space-y-5">
      <UnitBilling />
      {(['General Ward', 'Cabin', 'ICU', 'Emergency', 'NICU', 'PICU', 'Dialysis / Day care'] as const).map(
        type => (
          <section key={type}>
            <h2 className="mb-2 font-bold">{type}</h2>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {db.beds
                .filter(b => b.type === type)
                .map(b => {
                  const a = db.admissions.find(x => x.unit === b.id && !x.discharged)
                  const er = db.erCases.find(c => c.bed === b.id && c.status === 'IN_TREATMENT')
                  const occupant = db.patients.find(p => p.id === (a ?? er)?.patientId)?.name
                  return (
                    <div
                      key={b.id}
                      className={`rounded-xl border border-l-4 border-slate-200 bg-white p-3 text-sm ${color[b.status][0]}`}
                    >
                      <b className="flex items-center justify-between gap-2">
                        {b.id}
                        <span aria-hidden className={`h-2.5 w-2.5 rounded-full ${color[b.status][1]}`} />
                      </b>
                      {a || er ? (
                        <p>Occupied: {occupant}</p>
                      ) : (
                        <select
                          aria-label={`Status of ${b.id}`}
                          className="mt-2 w-full rounded border border-slate-200 bg-white p-1"
                          value={b.status}
                          onChange={e =>
                            update(
                              d => ({
                                beds: d.beds.map(x =>
                                  x.id === b.id ? { ...x, status: e.target.value as Bed['status'] } : x
                                )
                              }),
                              `${b.id} marked ${e.target.value}`
                            )
                          }
                        >
                          {Object.keys(color)
                            .filter(s => s !== 'Occupied' || b.status === s)
                            .map(s => (
                              <option key={s}>{s}</option>
                            ))}
                        </select>
                      )}
                    </div>
                  )
                })}
            </div>
          </section>
        )
      )}
    </div>
  )
}
