import { useState } from 'react'
import { useCure } from '../../../context/CureContext'
import { QuickForm } from '../../../components/office'
import { patientDue } from '../office/Clearance'
import { entry } from './entry'
export default function Security() {
  const { db, user, update } = useCure()
  const [q, setQ] = useState('')
  const pass = db.passes.find(p => q && [p.id, p.phone].includes(q.trim()))
  const name = (id: string) => db.patients.find(p => p.id === id)?.name
  const valid = pass && !pass.returnedAt && new Date(pass.validUntil) > new Date()
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold">Gate desk</h1>
      <section className="panel space-y-2">
        <h2 className="font-bold">Verify visitor or attendant pass</h2>
        <input
          className="field"
          aria-label="Pass number or phone"
          placeholder="Pass number or phone"
          value={q}
          onChange={e => setQ(e.target.value)}
        />
        {q &&
          (pass ? (
            <p className={`font-bold ${valid ? 'text-green-700' : 'text-red-600'}`}>
              {valid ? 'Valid' : 'Not valid'}: {pass.type} {pass.name}, for {name(pass.patientId)},{' '}
              {pass.unit}
            </p>
          ) : (
            <p>No pass found.</p>
          ))}
      </section>
      <section className="panel space-y-2">
        <h2 className="font-bold">Discharge gate pass</h2>
        {db.admissions.map(a => {
          const ok = !!db.clearances[a.id] && patientDue(db, a.patientId) === 0
          return (
            <p key={a.id} className="flex flex-wrap items-center gap-3 border-t py-2 text-sm">
              <span className="mr-auto">
                {name(a.patientId)}, {a.unit}.{' '}
                {!ok
                  ? 'Blocked: waiting for Accounts clearance'
                  : !a.discharged
                    ? 'Cleared, not discharged yet'
                    : 'Cleared'}
              </span>
              {db.gateOut[a.id] ? (
                <b>Left {db.gateOut[a.id]}</b>
              ) : (
                <button
                  className="btn disabled:opacity-40"
                  disabled={!ok || !a.discharged}
                  onClick={() =>
                    update(
                      d => ({ gateOut: { ...d.gateOut, [a.id]: new Date().toLocaleString('en-GB') } }),
                      'Gate pass released'
                    )
                  }
                >
                  Release
                </button>
              )}
            </p>
          )
        })}
      </section>
      <h2 className="font-bold">Parking tokens</h2>
      <QuickForm
        action="Issue token"
        fields={[['plate', 'Vehicle number']]}
        onSave={v =>
          update(d => ({ parking: [entry('', user!.name, v), ...d.parking] }), 'Parking token issued')
        }
      />
      {db.parking.map(p => (
        <p key={p.id} className="panel flex justify-between text-sm">
          <span>
            {p.id.slice(-5).toUpperCase()}: {p.data.plate}, in {p.at}
            {p.data.out && `, out ${p.data.out}`}
          </span>
          {!p.data.out && (
            <button
              className="font-bold text-primary"
              onClick={() =>
                update(
                  d => ({
                    parking: d.parking.map(x =>
                      x.id === p.id
                        ? { ...x, data: { ...x.data, out: new Date().toLocaleTimeString('en-GB') } }
                        : x
                    )
                  }),
                  'Vehicle left'
                )
              }
            >
              Mark exit
            </button>
          )}
        </p>
      ))}
    </div>
  )
}
