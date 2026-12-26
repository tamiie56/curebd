import { useState, type FormEvent } from 'react'
import { uid, useCure } from '../context/CureContext'
import { formData } from '../utils'

/** Asks a ward boy to bring a wheelchair or stretcher. Used by the front desk, nurses and housekeeping. */
export default function TransportForm() {
  const { user, update } = useCure()
  const [sent, setSent] = useState(false)
  const submit = (e: FormEvent<HTMLFormElement>) => {
    const f = formData(e),
      form = e.currentTarget
    update(
      d => ({
        transports: [
          {
            id: 'TR-' + uid().slice(-5).toUpperCase(),
            kind: f.kind as 'Wheelchair',
            patient: f.patient,
            from: f.from,
            to: f.to,
            urgent: f.urgent === 'on',
            status: 'REQUESTED' as const,
            by: user!.name,
            at: new Date().toISOString()
          },
          ...d.transports
        ]
      }),
      `${f.kind} requested for ${f.patient}`
    )
    setSent(true)
    form.reset()
  }
  return (
    <form
      onSubmit={submit}
      onChange={() => setSent(false)}
      className="panel grid gap-2 sm:grid-cols-4 print:hidden"
    >
      <h2 className="font-bold sm:col-span-4">Request a wheelchair or stretcher</h2>
      <select name="kind" aria-label="Equipment" className="field">
        <option>Wheelchair</option>
        <option>Stretcher</option>
      </select>
      <input required name="patient" aria-label="Patient" placeholder="Patient" className="field" />
      <input required name="from" aria-label="Pick up from" placeholder="From" className="field" />
      <input required name="to" aria-label="Take to" placeholder="To" className="field" />
      <label className="flex items-center gap-2 text-sm font-bold">
        <input type="checkbox" name="urgent" />
        Urgent
      </label>
      <button className="btn sm:col-span-3">Send request</button>
      {sent && (
        <p role="status" className="text-sm sm:col-span-4">
          Request sent to housekeeping.
        </p>
      )}
    </form>
  )
}
