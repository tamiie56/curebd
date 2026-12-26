import { useState, type FormEvent } from 'react'
import { useCure } from '../context/CureContext'
import { today, BLOOD_GROUPS } from '../utils'
import type { BloodGroup } from '../types'

/** `staff` adds a patient picker; otherwise a signed-in patient is linked automatically. */
export default function BloodRequestForm({ staff = false }: { staff?: boolean }) {
  const { db, user, requestBlood } = useCure()
  const me = !staff && user?.role === 'PATIENT' ? db.patients.find(p => p.id === user.id) : undefined
  const [patientId, setPatientId] = useState('')
  const [sent, setSent] = useState('')
  const picked = db.patients.find(p => p.id === patientId) ?? me
  const unit = (id: string) => db.admissions.find(a => a.patientId === id && !a.discharged)?.unit
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>
    setSent(
      requestBlood({
        patientId: patientId || undefined,
        patientName: f.patientName.trim(),
        phone: f.phone,
        group: f.group as BloodGroup,
        units: +f.units,
        needBy: f.needBy,
        reason: f.reason
      })
    )
    e.currentTarget.reset()
    setPatientId('')
  }
  return (
    <div className="panel space-y-3">
      <h2 className="font-bold">Request blood</h2>
      {staff && (
        <select
          aria-label="Link to patient record"
          className="field"
          value={patientId}
          onChange={e => setPatientId(e.target.value)}
        >
          <option value="">Not linked to a patient record</option>
          {db.patients.map(p => (
            <option key={p.id} value={p.id}>
              {p.name}
              {unit(p.id) ? `, admitted in ${unit(p.id)}` : ''}
            </option>
          ))}
        </select>
      )}
      <form key={picked?.id ?? 'new'} onSubmit={submit} className="grid gap-2 sm:grid-cols-2">
        <input
          required
          name="patientName"
          aria-label="Patient name"
          placeholder="Patient name"
          className="field"
          defaultValue={picked?.name}
        />
        <input
          required
          name="phone"
          type="tel"
          pattern="01[3-9][0-9]{8}"
          title="11-digit mobile number"
          aria-label="Contact number"
          placeholder="01XXXXXXXXX"
          className="field"
          defaultValue={picked?.phone}
        />
        <select
          required
          name="group"
          aria-label="Blood group"
          className="field"
          defaultValue={picked?.blood ?? ''}
        >
          <option value="">Blood group</option>
          {BLOOD_GROUPS.map(g => (
            <option key={g}>{g}</option>
          ))}
        </select>
        <input
          required
          name="units"
          type="number"
          min={1}
          max={10}
          aria-label="Units needed"
          placeholder="Units needed"
          className="field"
        />
        <label className="text-sm">
          Needed by
          <input required name="needBy" type="date" min={today()} defaultValue={today()} className="field" />
        </label>
        <label className="text-sm">
          Reason
          <input required name="reason" placeholder="Surgery, anaemia, accident" className="field" />
        </label>
        <button className="btn !bg-red-600 sm:col-span-2">Send blood request</button>
      </form>
      {sent && (
        <p role="status" className="text-sm font-bold text-green-800">
          Request {sent} is waiting for approval.
        </p>
      )}
    </div>
  )
}
