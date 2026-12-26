import { useCure } from '../../../context/CureContext'
import { dueOf } from '../../../billing'
import { tk } from '../../../components/ui'
import type { Db } from '../../../types'
export const patientDue = (d: Db, patientId: string) =>
  d.invoices.filter(i => i.patientId === patientId).reduce((s, i) => s + dueOf(d, i), 0)
export default function Clearance() {
  const { db, user, update } = useCure()
  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-extrabold">Discharge clearance</h1>
      {db.admissions
        .filter(a => !db.gateOut[a.id])
        .map(a => {
          const due = patientDue(db, a.patientId)
          return (
            <p key={a.id} className="panel flex flex-wrap items-center gap-3 text-sm">
              <span className="mr-auto">
                {db.patients.find(p => p.id === a.patientId)?.name}, {a.unit}. Due {tk(due)}
              </span>
              {db.clearances[a.id] && !due ? (
                <b>CLEARED by {db.clearances[a.id]}</b>
              ) : (
                <button
                  className="btn disabled:opacity-40"
                  disabled={due > 0}
                  onClick={() =>
                    update(
                      d => ({ clearances: { ...d.clearances, [a.id]: user!.name } }),
                      'Discharge cleared'
                    )
                  }
                >
                  Approve discharge clearance
                </button>
              )}
            </p>
          )
        })}
    </div>
  )
}
