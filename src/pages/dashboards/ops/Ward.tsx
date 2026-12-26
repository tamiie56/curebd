import Empty from '../../../components/Empty'
import { useState } from 'react'
import { useCure, uid } from '../../../context/CureContext'
import { QuickForm, opts } from '../../../components/office'
import { entry } from './entry'
/** rounds: doctor. care: nurse. transfers: whoever approves a bed move. */
export default function Ward({ view }: { view: 'rounds' | 'care' | 'transfers' }) {
  const { db, user, update } = useCure()
  const admitted = db.admissions.filter(a => !a.discharged)
  const [id, setId] = useState(admitted[0]?.id ?? '')
  const a = admitted.find(x => x.id === id) ?? admitted[0]
  const name = (pid?: string) => db.patients.find(p => p.id === pid)?.name
  if (view === 'transfers')
    return (
      <div className="space-y-3">
        <h1 className="text-2xl font-extrabold">Bed transfer requests</h1>
        {!db.transfers.length && <Empty text="No transfer requests." action="View beds" to="/admin/beds" />}
        {db.transfers.map(t => {
          const from = db.admissions.find(x => x.id === t.ref),
            free = db.beds.find(b => b.id === t.data.to)?.status === 'Available'
          return (
            <p key={t.id} className="panel flex flex-wrap items-center gap-3 text-sm">
              <span className="mr-auto">
                {name(from?.patientId)} to {t.data.to}: {t.data.reason} ({t.by})
              </span>
              {t.data.done ? (
                <b>Moved</b>
              ) : (
                <button
                  className="btn disabled:opacity-40"
                  disabled={!free || !from || !!from.discharged}
                  onClick={() =>
                    update(d => {
                      const bed = d.beds.find(b => b.id === t.data.to)!
                      return {
                        admissions: d.admissions.map(x =>
                          x.id === t.ref
                            ? {
                                ...x,
                                unit: bed.id,
                                type: bed.type === 'ICU' ? 'ICU' : bed.type === 'Cabin' ? 'Cabin' : 'Ward'
                              }
                            : x
                        ),
                        beds: d.beds.map(b =>
                          b.id === bed.id
                            ? { ...b, status: 'Occupied' }
                            : b.id === from!.unit
                              ? { ...b, status: 'Dirty' }
                              : b
                        ),
                        transfers: d.transfers.map(x =>
                          x.id === t.id ? { ...x, data: { ...x.data, done: '1' } } : x
                        )
                      }
                    }, 'Patient transferred')
                  }
                >
                  Approve move
                </button>
              )}
            </p>
          )
        })}
      </div>
    )
  const list = view === 'rounds' ? db.rounds : db.fluids
  const mine = list.filter(x => x.ref === a?.id)
  const total = (dir: string) =>
    mine
      .filter(x => x.data.dir === dir && x.at.startsWith(new Date().toLocaleDateString('en-GB')))
      .reduce((s, x) => s + +x.data.ml, 0)
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold">
        {view === 'rounds' ? 'IPD daily round notes' : 'Intake and output chart'}
      </h1>
      {!a ? (
        <p className="panel">No admitted patients.</p>
      ) : (
        <>
          <select aria-label="Patient" className="field" value={a.id} onChange={e => setId(e.target.value)}>
            {admitted.map(x => (
              <option key={x.id} value={x.id}>
                {x.unit}, {name(x.patientId)}
              </option>
            ))}
          </select>
          {view === 'rounds' ? (
            <QuickForm
              key={a.id}
              action="Save round note"
              fields={[
                ['note', 'Progress note'],
                ['orders', 'New orders']
              ]}
              onSave={v =>
                update(d => ({ rounds: [entry(a.id, user!.name, v), ...d.rounds] }), 'Round note saved')
              }
            />
          ) : (
            <>
              <QuickForm
                key={a.id}
                action="Record"
                fields={[
                  ['dir', 'Direction', opts('Intake', 'Output')],
                  ['type', 'Fluid (oral, IV, urine, drain)'],
                  ['ml', 'Amount (ml)', 'number']
                ]}
                onSave={v =>
                  update(d => ({ fluids: [entry(a.id, user!.name, v), ...d.fluids] }), 'Fluid recorded')
                }
              />
              <p className="panel font-bold">
                Today: intake {total('Intake')} ml, output {total('Output')} ml, balance{' '}
                {total('Intake') - total('Output')} ml
              </p>
            </>
          )}
          {mine.map(x => (
            <p key={x.id} className="panel text-sm">
              <b>
                {x.at}, {x.by}
              </b>
              <br />
              {view === 'rounds'
                ? `${x.data.note}. Orders: ${x.data.orders}`
                : `${x.data.dir}: ${x.data.type}, ${x.data.ml} ml`}
            </p>
          ))}
          {view === 'care' && (
            <>
              <h2 className="font-bold">Request bed or ICU transfer</h2>
              <QuickForm
                key={'t' + a.id}
                action="Request transfer"
                fields={[
                  [
                    'to',
                    'Move to',
                    db.beds.filter(b => b.status === 'Available').map(b => [b.id, `${b.id}, ${b.type}`])
                  ],
                  ['reason', 'Reason']
                ]}
                onSave={v =>
                  update(
                    d => ({ transfers: [entry(a.id, user!.name, v), ...d.transfers] }),
                    'Transfer requested'
                  )
                }
              />
            </>
          )}
        </>
      )}
      {view === 'rounds' && (
        <>
          <h2 className="font-bold">Internal referral</h2>
          <QuickForm
            action="Refer patient"
            fields={[
              ['patientId', 'Patient', db.patients.map(p => [p.id, p.name])],
              [
                'doctorId',
                'Specialist',
                db.doctors.filter(d => d.id !== user!.id).map(d => [d.id, `${d.name}, ${d.specialty}`])
              ],
              ['reason', 'Reason']
            ]}
            onSave={v => {
              update(
                d => ({
                  alerts: [
                    {
                      id: uid(),
                      at: new Date().toLocaleString('en-GB'),
                      doctorId: v.doctorId,
                      text: `Referral from ${user!.name}: ${name(v.patientId)}. ${v.reason}`,
                      seen: false
                    },
                    ...d.alerts
                  ]
                }),
                'Patient referred'
              )
              alert('Referral sent to the specialist.')
            }}
          />
        </>
      )}
    </div>
  )
}
