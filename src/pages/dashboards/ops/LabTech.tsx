import BarcodeButton from '../../../components/Barcodes'
import { useCure } from '../../../context/CureContext'
import LabReport, { flag, rowsFor } from '../../../components/LabReport'
import { formData } from '../../../utils'
import { isImaging } from './shared'
export default function LabTech() {
  const { db, update, collectSample, publishReport, setDelivery } = useCure()
  const tests = db.labTests.filter(t => !isImaging(t.test))
  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-extrabold">Sample collection queue</h1>
      {tests.map(t => {
        const ride = db.deliveries[t.id]
        if (t.status === 'Ready')
          return t.values ? (
            <LabReport key={t.id} test={t} />
          ) : (
            <p key={t.id} className="panel">
              {t.test}: {t.result ?? 'Report ready'}
            </p>
          )
        return (
          <div key={t.id} className="panel space-y-2">
            <p>
              <b>{t.test}</b>, {db.patients.find(p => p.id === t.patientId)?.name}.{' '}
              {t.stage?.replace('_', ' ') ?? 'Awaiting sample'}{' '}
              {t.sample && <b className="ml-2 border-x-4 border-double px-2 tracking-widest">{t.sample}</b>}{' '}
              {t.sample && (
                <BarcodeButton
                  code={t.sample}
                  title={`${t.test}, ${db.patients.find(p => p.id === t.patientId)?.name}`}
                />
              )}
            </p>
            {t.home && (
              <p className="text-sm">
                Home collection: {t.home}. Rider: {ride?.status.replace(/_/g, ' ') ?? 'not assigned'}
              </p>
            )}
            {!t.stage &&
              (t.home ? (
                !ride && (
                  <button className="btn" onClick={() => setDelivery(t.id, { status: 'ASSIGNED' })}>
                    Assign rider
                  </button>
                )
              ) : (
                <button className="btn" onClick={() => collectSample(t.id)}>
                  Collect sample
                </button>
              ))}
            {t.stage === 'SAMPLE_COLLECTED' && (
              <button
                className="btn"
                onClick={() =>
                  update(
                    d => ({
                      labTests: d.labTests.map(x => (x.id === t.id ? { ...x, stage: 'PROCESSING' } : x))
                    }),
                    'Sample processing'
                  )
                }
              >
                Start processing
              </button>
            )}
            {t.stage === 'PROCESSING' && (
              <form
                className="grid gap-2 sm:grid-cols-2"
                onSubmit={e => {
                  const values = formData(e) as Record<string, string>
                  publishReport(t.id, {
                    values,
                    result: rowsFor(t.test)
                      .map(([n, u, l, h]) => `${n} ${values[n]} ${u} ${flag(values[n], l, h)}`.trim())
                      .join(', ')
                  })
                }}
              >
                {rowsFor(t.test).map(([n, u, l, h]) => (
                  <label key={n} className="text-sm">
                    {n} {u && `(${u})`} {l !== undefined && `normal ${l} to ${h}`}
                    <input
                      required
                      name={n}
                      type={l === undefined ? 'text' : 'number'}
                      step="any"
                      className="field"
                      onChange={e =>
                        e.target.classList.toggle('!border-red-500', !!flag(e.target.value, l, h))
                      }
                    />
                  </label>
                ))}
                <button className="btn sm:col-span-2">Sign and publish report</button>
              </form>
            )}
          </div>
        )
      })}
    </div>
  )
}
