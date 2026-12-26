import { useCure } from '../../../context/CureContext'
import { QuickForm } from '../../../components/office'
import type { Feedback } from '../../../types'
export default function FeedbackDesk() {
  const { db, update } = useCure()
  const list = db.feedback
  const set = (id: string, patch: Partial<Feedback>) =>
    update(
      d => ({ feedback: d.feedback.map(f => (f.id === id ? { ...f, ...patch } : f)) }),
      `Feedback ${id} updated`
    )
  const average = list.length ? (list.reduce((s, f) => s + f.rating, 0) / list.length).toFixed(1) : '-'
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold">Feedback and complaints</h1>
      <div className="panel text-sm">
        <p className="font-bold">
          Average {average} from {list.length}, {list.filter(f => f.status !== 'RESOLVED').length} unresolved
        </p>
        {[5, 4, 3, 2, 1].map(n => {
          const count = list.filter(f => f.rating === n).length
          return (
            <p key={n} className="flex items-center gap-2">
              <span className="w-8">{n}★</span>
              <span className="h-2 flex-1 rounded-full bg-slate-200">
                <span
                  className="block h-2 rounded-full bg-accent"
                  style={{ width: `${list.length ? (count / list.length) * 100 : 0}%` }}
                />
              </span>
              {count}
            </p>
          )
        })}
      </div>
      {list.map(f => (
        <div key={f.id} className="panel space-y-2 text-sm">
          <p>
            <b>
              {f.id}, {f.kind}
            </b>
            , {f.rating}★, {f.name}: {f.text}
          </p>
          <p>
            {f.status}
            {f.department && `, ${f.department}`}
            {f.reply && `. ${f.reply}`}
          </p>
          {f.status !== 'RESOLVED' && (
            <>
              <select
                aria-label="Assign department"
                className="field"
                value={f.department ?? ''}
                onChange={e => set(f.id, { department: e.target.value, status: 'ASSIGNED' })}
              >
                <option value="" disabled>
                  Assign to department
                </option>
                {['Front desk', 'Nursing', 'Medical', 'Pharmacy', 'Lab', 'Accounts', 'Housekeeping'].map(
                  x => (
                    <option key={x}>{x}</option>
                  )
                )}
              </select>
              {f.department && (
                <QuickForm
                  action="Resolve"
                  fields={[['reply', 'Resolution note']]}
                  onSave={v => set(f.id, { reply: v.reply, status: 'RESOLVED' })}
                />
              )}
            </>
          )}
        </div>
      ))}
    </div>
  )
}
