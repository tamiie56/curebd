import { useState, type FormEvent } from 'react'
import { uid, useCure } from '../../../context/CureContext'
import { BLOOD_GROUPS, formData } from '../../../utils'
import type { Patient } from '../../../types'

export default function Registration() {
  const { db, update } = useCure()
  const [edit, setEdit] = useState<Patient | null>(null)
  const [card, setCard] = useState('')
  const [error, setError] = useState('')
  const [q, setQ] = useState('')
  const save = (e: FormEvent<HTMLFormElement>) => {
    const f = formData(e),
      form = e.currentTarget
    const same = db.patients.find(p => p.id !== edit?.id && f.nid && p.nid === f.nid)
    if (same) return setError(`This NID is already registered to ${same.name} (${same.regNo}).`)
    const family = db.patients.find(
      p => p.id !== edit?.id && p.phone === f.phone && p.name.toLowerCase() === f.name.toLowerCase()
    )
    if (family) return setError(`${family.name} with this phone is already on file. Use Edit on that record.`)
    const shared = db.patients.find(p => p.id !== edit?.id && p.phone === f.phone)
    if (
      shared &&
      !confirm(
        `This phone number is already used by ${shared.name} (${shared.regNo}). Register ${f.name} as a different person?`
      )
    )
      return
    const patient: Patient = {
      ...edit,
      id: edit?.id ?? uid(),
      regNo: edit?.regNo,
      name: f.name,
      phone: f.phone,
      nid: f.nid || undefined,
      age: f.age ? +f.age : undefined,
      gender: f.gender as Patient['gender'],
      blood: f.blood || undefined,
      emergency: `${f.eName}, ${f.ePhone}`,
      address: f.address,
      allergies: f.allergies || undefined
    }
    update(
      d => ({
        patients: edit ? d.patients.map(p => (p.id === patient.id ? patient : p)) : [...d.patients, patient]
      }),
      `${edit ? 'Updated' : 'Registered'} ${patient.name}`
    )
    setEdit(null)
    setError('')
    setCard(patient.id)
    form.reset()
  }
  const [eName = '', ePhone = ''] = edit?.emergency?.split(', ') ?? []
  const printed = db.patients.find(p => p.id === card)
  const term = q.trim().toLowerCase()
  const found = db.patients
    .filter(p => !term || `${p.name} ${p.phone} ${p.nid} ${p.regNo}`.toLowerCase().includes(term))
    .slice()
    .reverse()
    .slice(0, 15)
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold print:hidden">
        {edit ? `Edit ${edit.name}` : 'New patient registration'}
      </h1>
      {printed && (
        <div className="max-w-sm">
          <article id="slip" className="panel space-y-1 !border-2 !border-primary text-sm">
            <p className="font-extrabold">CureBD patient card</p>
            <p className="text-2xl font-extrabold">{printed.regNo ?? printed.id}</p>
            <p>
              <b>{printed.name}</b>
              {printed.age ? `, ${printed.age} y` : ''}
              {printed.gender && `, ${printed.gender}`}
            </p>
            <p>
              Blood group: <b>{printed.blood ?? 'Unknown'}</b>
            </p>
            <p>Phone: {printed.phone}</p>
            <p>Emergency: {printed.emergency ?? '-'}</p>
            {printed.allergies && <p className="font-bold">Allergy: {printed.allergies}</p>}
          </article>
          <div className="mt-2 flex gap-3 print:hidden">
            <button className="btn" onClick={() => window.print()}>
              Print card
            </button>
            <button onClick={() => setCard('')}>Close</button>
          </div>
        </div>
      )}
      <form key={edit?.id ?? 'new'} onSubmit={save} className="panel grid gap-2 sm:grid-cols-4 print:hidden">
        <input
          required
          name="name"
          aria-label="Full name"
          placeholder="Full name"
          defaultValue={edit?.name}
          className="field sm:col-span-2"
        />
        <input
          required
          name="phone"
          type="tel"
          pattern="01[3-9][0-9]{8}"
          title="11-digit mobile number"
          aria-label="Mobile"
          placeholder="Mobile (01XXXXXXXXX)"
          defaultValue={edit?.phone}
          className="field sm:col-span-2"
        />
        <input
          name="nid"
          inputMode="numeric"
          pattern="[0-9]{10}|[0-9]{13}|[0-9]{17}"
          title="10, 13 or 17 digits"
          aria-label="NID"
          placeholder="NID (10, 13 or 17 digits)"
          defaultValue={edit?.nid}
          className="field sm:col-span-2"
        />
        <input
          required
          name="age"
          type="number"
          min={0}
          max={120}
          aria-label="Age"
          placeholder="Age"
          defaultValue={edit?.age}
          className="field"
        />
        <select name="gender" aria-label="Gender" defaultValue={edit?.gender ?? 'Female'} className="field">
          <option>Female</option>
          <option>Male</option>
          <option>Other</option>
        </select>
        <select name="blood" aria-label="Blood group" defaultValue={edit?.blood ?? ''} className="field">
          <option value="">Blood group unknown</option>
          {BLOOD_GROUPS.map(g => (
            <option key={g}>{g}</option>
          ))}
        </select>
        <input
          name="allergies"
          aria-label="Allergies"
          placeholder="Allergies (optional)"
          defaultValue={edit?.allergies}
          className="field sm:col-span-3"
        />
        <input
          required
          name="eName"
          aria-label="Emergency contact name"
          placeholder="Emergency contact name"
          defaultValue={eName}
          className="field sm:col-span-2"
        />
        <input
          required
          name="ePhone"
          type="tel"
          pattern="01[3-9][0-9]{8}"
          title="11-digit mobile number"
          aria-label="Emergency contact mobile"
          placeholder="Emergency contact mobile"
          defaultValue={ePhone}
          className="field sm:col-span-2"
        />
        <input
          required
          name="address"
          aria-label="Address"
          placeholder="Address"
          defaultValue={edit?.address}
          className="field sm:col-span-4"
        />
        {error && (
          <p role="alert" className="text-sm text-red-600 sm:col-span-4">
            {error}
          </p>
        )}
        <button className="btn sm:col-span-3">{edit ? 'Save changes' : 'Register patient'}</button>
        <button
          type="button"
          onClick={() => {
            setEdit(null)
            setError('')
          }}
        >
          {edit ? 'Cancel edit' : ''}
        </button>
      </form>
      <section className="panel print:hidden">
        <h2 className="font-bold">Patient records</h2>
        <input
          aria-label="Search records"
          placeholder="Search name, phone, NID or registration number"
          className="field my-2"
          value={q}
          onChange={e => setQ(e.target.value)}
        />
        <ul className="divide-y">
          {found.map(p => (
            <li key={p.id} className="flex flex-wrap justify-between gap-2 py-2 text-sm">
              <span>
                <b>{p.name}</b> {p.regNo} {p.phone}
                {p.blood && `, ${p.blood}`}
              </span>
              <span className="flex gap-3">
                <button
                  className="text-primary"
                  onClick={() => {
                    setEdit(p)
                    window.scrollTo(0, 0)
                  }}
                >
                  Edit
                </button>
                <button
                  onClick={() => {
                    setCard(p.id)
                    window.scrollTo(0, 0)
                  }}
                >
                  Card
                </button>
              </span>
            </li>
          ))}
          {!found.length && <li className="py-2 text-sm">No record matches.</li>}
        </ul>
      </section>
    </div>
  )
}
