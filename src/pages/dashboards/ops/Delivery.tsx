import { useCure } from '../../../context/CureContext'
import { tk } from '../../../components/ui'
import { formData } from '../../../utils'
import { otp } from './shared'
const next = { ASSIGNED: 'PICKED_UP', PICKED_UP: 'ON_THE_WAY', ON_THE_WAY: 'DELIVERED' } as const
export default function Delivery() {
  const { db, setDelivery, collectSample } = useCure()
  const jobs = [
    ...db.orders
      .filter(o => ['PACKING', 'OUT_FOR_DELIVERY'].includes(o.status) || db.deliveries[o.id])
      .map(o => ({
        id: o.id,
        kind: 'Pharmacy order',
        who: o.name,
        phone: o.phone,
        at: o.address,
        due: /cash|cod/i.test(o.payment) ? o.total : 0
      })),
    ...db.labTests
      .filter(t => t.home && db.deliveries[t.id])
      .map(t => {
        const p = db.patients.find(x => x.id === t.patientId)
        return {
          id: t.id,
          kind: `Sample pickup: ${t.test}`,
          who: p?.name,
          phone: p?.phone,
          at: t.home!,
          due: 0
        }
      })
  ]
  const cash = Object.values(db.deliveries).reduce((s, d) => s + (d.cash ?? 0), 0)
  return (
    <div className="mx-auto max-w-md space-y-3">
      <h1 className="text-2xl font-extrabold">My tasks</h1>
      <p className="panel flex justify-between">
        <span>Cash collected</span>
        <b>{tk(cash)}</b>
      </p>
      {!jobs.length && <p className="panel">No tasks. Orders appear here once the pharmacy packs them.</p>}
      {jobs.map(j => {
        const status = db.deliveries[j.id]?.status ?? 'ASSIGNED',
          step = status === 'DELIVERED' ? undefined : next[status],
          sample = j.kind.startsWith('Sample')
        return (
          <div key={j.id} className="panel space-y-2">
            <p className="font-bold">{j.kind}</p>
            <p className="text-sm">
              {j.who}, {j.at}.{' '}
              {j.phone && (
                <a className="text-primary" href={`tel:${j.phone}`}>
                  {j.phone}
                </a>
              )}
            </p>
            <p className="text-sm">
              {status.replace(/_/g, ' ')}
              {j.due > 0 && `. Collect ${tk(j.due)}`}
            </p>
            {step && step !== 'DELIVERED' && (
              <button className="btn w-full" onClick={() => setDelivery(j.id, { status: step })}>
                Mark {step.replace(/_/g, ' ').toLowerCase()}
              </button>
            )}
            {step === 'DELIVERED' && (
              <form
                className="space-y-2"
                onSubmit={e => {
                  const f = formData(e) as Record<string, string>
                  if (f.code !== otp(j.id) && !f.signature?.trim())
                    return alert('Enter the correct OTP or a signature name.')
                  setDelivery(j.id, { status: step, signature: f.signature, cash: j.due })
                  if (sample) collectSample(j.id)
                }}
              >
                <input
                  name="code"
                  inputMode="numeric"
                  placeholder="Customer OTP"
                  aria-label="OTP"
                  className="field"
                />
                <input
                  name="signature"
                  placeholder="Or signature (receiver's name)"
                  aria-label="Signature"
                  className="field"
                />
                {j.due > 0 && (
                  <label className="flex gap-2 text-sm">
                    <input type="checkbox" required />I collected {tk(j.due)}
                  </label>
                )}
                <button className="btn w-full">{sample ? 'Hand sample to lab' : 'Confirm delivery'}</button>
              </form>
            )}
          </div>
        )
      })}
    </div>
  )
}
