import { useCure, uid } from '../../../context/CureContext'
import { QuickForm, opts } from '../../../components/office'
import { today, addDays } from '../../../utils'
import type { Asset } from '../../../types'
/** `report` is the staff view: they can raise a ticket, and only the admin changes assets. */
export default function Assets({ report = false }) {
  const { db, user, update } = useCure()
  const raise = (
    <QuickForm
      action="Report fault"
      fields={[
        ['assetId', 'Equipment', db.assets.map(a => [a.id, a.name])],
        ['issue', 'What is wrong']
      ]}
      onSave={v =>
        update(
          d => ({
            tickets: [
              { id: uid(), assetId: v.assetId, issue: v.issue, by: user!.name, at: today() },
              ...d.tickets
            ]
          }),
          'Maintenance ticket raised'
        )
      }
    />
  )
  const set = (id: string, patch: Partial<Asset>) =>
    update(d => ({ assets: d.assets.map(a => (a.id === id ? { ...a, ...patch } : a)) }), 'Asset updated')
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold">
        {report ? 'Report an equipment fault' : 'Equipment and maintenance'}
      </h1>
      {!report && (
        <>
          <QuickForm
            action="Add equipment"
            fields={[
              ['name', 'Equipment'],
              ['warranty', 'Warranty until', 'date'],
              ['lastService', 'Last service', 'date'],
              ['nextDue', 'Next maintenance', 'date']
            ]}
            onSave={v =>
              update(
                d => ({
                  assets: [
                    ...d.assets,
                    { ...(v as unknown as Omit<Asset, 'id' | 'status'>), id: uid(), status: 'WORKING' }
                  ]
                }),
                'Equipment added'
              )
            }
          />
          {db.assets.map(a => (
            <div key={a.id} className="panel flex flex-wrap items-center gap-3 text-sm">
              <p className="mr-auto">
                <b>{a.name}</b>
                <br />
                Warranty {a.warranty}
                {a.warranty < today() && ' (expired)'}, serviced {a.lastService}
                <br />
                <span className={a.nextDue <= today() ? 'font-bold text-red-600' : ''}>
                  Next maintenance {a.nextDue}
                  {a.nextDue <= today() && ' (overdue)'}
                </span>
              </p>
              <select
                aria-label={`${a.name} status`}
                className="field !w-48"
                value={a.status}
                onChange={e => set(a.id, { status: e.target.value as Asset['status'] })}
              >
                {opts('WORKING', 'UNDER_REPAIR', 'OUT_OF_SERVICE').map(([v]) => (
                  <option key={v} value={v}>
                    {v.replace(/_/g, ' ')}
                  </option>
                ))}
              </select>
              <button
                className="btn"
                onClick={() =>
                  set(a.id, { lastService: today(), nextDue: addDays(today(), 90), status: 'WORKING' })
                }
              >
                Log service
              </button>
            </div>
          ))}
        </>
      )}
      {raise}
      <div className="panel">
        {!db.tickets.length && <p className="text-sm">No tickets.</p>}
        {db.tickets.map(t => (
          <p key={t.id} className="flex flex-wrap items-center gap-3 border-t py-2 text-sm">
            <span className="mr-auto">
              {db.assets.find(a => a.id === t.assetId)?.name}: {t.issue}. {t.by}, {t.at}
            </span>
            {t.done ? (
              <b>Closed</b>
            ) : report ? (
              <b>Open</b>
            ) : (
              <button
                className="btn"
                onClick={() =>
                  update(
                    d => ({ tickets: d.tickets.map(x => (x.id === t.id ? { ...x, done: true } : x)) }),
                    'Ticket closed'
                  )
                }
              >
                Close ticket
              </button>
            )}
          </p>
        ))}
      </div>
    </div>
  )
}
