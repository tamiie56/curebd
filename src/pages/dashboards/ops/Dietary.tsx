import { useCure } from '../../../context/CureContext'
import { today } from '../../../utils'
const diets = ['Normal', 'Diabetic', 'Liquid', 'Low-Salt', 'Post-Op']
const meals = ['Breakfast', 'Lunch', 'Dinner']
/** `orders` is the doctor's view, where the diet is set; the canteen only reads it. */
export default function Dietary({ orders = false }) {
  const { db, update } = useCure()
  const admitted = db.admissions.filter(a => !a.discharged)
  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-extrabold">{orders ? 'Diet orders' : `Meal distribution, ${today()}`}</h1>
      {!admitted.length && <p className="panel">No admitted patients.</p>}
      {admitted.map(a => (
        <div key={a.id} className="panel flex flex-wrap items-center gap-4">
          <p className="mr-auto">
            <b>{a.unit}</b>, {db.patients.find(p => p.id === a.patientId)?.name}
          </p>
          {orders ? (
            <select
              aria-label="Diet"
              className="field !w-44"
              value={db.diets[a.id] ?? 'Normal'}
              onChange={e =>
                update(
                  d => ({ diets: { ...d.diets, [a.id]: e.target.value } }),
                  `Diet for ${a.unit}: ${e.target.value}`
                )
              }
            >
              {diets.map(x => (
                <option key={x}>{x}</option>
              ))}
            </select>
          ) : (
            <>
              <span className="font-bold text-primary">{db.diets[a.id] ?? 'Normal'} diet</span>
              {meals.map(m => {
                const key = `${today()}|${a.id}|${m}`
                return (
                  <label key={m} className="flex gap-1 text-sm">
                    <input
                      type="checkbox"
                      checked={!!db.meals[key]}
                      onChange={e =>
                        update(
                          d => ({ meals: { ...d.meals, [key]: e.target.checked } }),
                          `${m} for ${a.unit}`
                        )
                      }
                    />
                    {m}
                  </label>
                )
              })}
            </>
          )}
        </div>
      ))}
    </div>
  )
}
