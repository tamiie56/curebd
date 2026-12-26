import { useState, type FormEvent } from 'react'
import { roleLabel, useCure } from '../../../context/CureContext'
import { seed } from '../../../data/seed'
import type { Doctor, Role } from '../../../types'
const MEMBER_ROLES: Role[] = ['NURSE', 'PHARMACIST', 'STAFF', 'RECEPTIONIST', 'ACCOUNTANT', 'HOUSEKEEPING']
export default function Team() {
  const { db, update } = useCure()
  const [edit, setEdit] = useState<Doctor | null>(null)
  const [error, setError] = useState('')
  const saveDoctor = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>
    if (+f.to <= +f.from) return setError('Closing hour must be after opening hour.')
    const doc: Doctor = {
      days: [6, 0, 1, 2, 3, 4],
      rating: 4.5,
      ...edit,
      id: edit?.id ?? `d${Date.now()}`,
      name: f.name,
      specialty: f.specialty,
      degree: f.degree,
      bmdcNo: f.bmdcNo,
      chamber: f.chamber,
      fee: +f.fee,
      from: +f.from,
      to: +f.to
    }
    update(
      d => ({ doctors: edit ? d.doctors.map(x => (x.id === doc.id ? doc : x)) : [...d.doctors, doc] }),
      `Saved ${doc.name}`
    )
    setEdit(null)
    setError('')
    e.currentTarget.reset()
  }
  const addStaff = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>
    const email = f.email.toLowerCase()
    if (db.users.some(u => u.email === email)) return setError('That email is already in use.')
    update(
      d => ({
        users: [
          ...d.users,
          { id: `u${Date.now()}`, name: f.name, email, role: f.role as Role, password: 'demo123' }
        ]
      }),
      `Added ${f.name}`
    )
    setError('')
    e.currentTarget.reset()
  }
  const removeDoctor = (d: Doctor) => {
    if (db.appointments.some(a => a.doctorId === d.id && a.status !== 'Done' && a.status !== 'Cancelled'))
      return setError(`${d.name} still has open appointments.`)
    if (db.surgeries.some(s => s.surgeonId === d.id && s.status !== 'COMPLETED'))
      return setError(`${d.name} still has surgeries to perform.`)
    if (confirm(`Delete ${d.name}?`))
      update(x => ({ doctors: x.doctors.filter(y => y.id !== d.id) }), `Deleted ${d.name}`)
  }
  const fields = [
    ['name', 'Name'],
    ['specialty', 'Specialty'],
    ['degree', 'Degree'],
    ['bmdcNo', 'BMDC registration no.'],
    ['chamber', 'Chamber days and place'],
    ['fee', 'Fee (৳)'],
    ['from', 'Opens (hour, 0–23)'],
    ['to', 'Closes (hour, 0–23)']
  ] as const
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold">Team</h1>
      {error && (
        <p role="alert" className="text-red-600">
          {error}
        </p>
      )}
      <form key={edit?.id ?? 'new'} onSubmit={saveDoctor} className="panel grid gap-2 sm:grid-cols-4">
        {fields.map(([k, label]) => (
          <input
            key={k}
            name={k}
            required
            aria-label={label}
            placeholder={label}
            type={['fee', 'from', 'to'].includes(k) ? 'number' : 'text'}
            min={0}
            max={k === 'from' || k === 'to' ? 23 : undefined}
            defaultValue={edit?.[k]}
            className="field"
          />
        ))}
        <button className="btn">{edit ? 'Save doctor' : 'Add doctor'}</button>
      </form>
      <ul className="panel divide-y">
        {db.doctors.map(d => (
          <li key={d.id} className="flex flex-wrap justify-between gap-2 py-2">
            <span>
              <b>{d.name}</b>, {d.specialty}, ৳{d.fee}
            </span>
            <span className="flex gap-3">
              <button onClick={() => setEdit(d)}>Edit</button>
              <button className="text-red-600" onClick={() => removeDoctor(d)}>
                Delete
              </button>
            </span>
          </li>
        ))}
      </ul>
      <form onSubmit={addStaff} className="panel grid gap-2 sm:grid-cols-4">
        <input name="name" required placeholder="Staff name" className="field" />
        <input name="email" type="email" required placeholder="Email" className="field" />
        <select name="role" aria-label="Role" className="field">
          {MEMBER_ROLES.map(r => (
            <option key={r} value={r}>
              {roleLabel[r]}
            </option>
          ))}
        </select>
        <button className="btn">Add member</button>
      </form>
      <ul className="panel divide-y">
        {db.users
          .filter(u => MEMBER_ROLES.includes(u.role))
          .map(u => (
            <li key={u.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
              <input
                aria-label="Name"
                className="field !w-56"
                defaultValue={u.name}
                onBlur={e => {
                  const name = e.target.value.trim()
                  if (name && name !== u.name)
                    update(
                      d => ({ users: d.users.map(x => (x.id === u.id ? { ...x, name } : x)) }),
                      `Renamed ${name}`
                    )
                }}
              />
              <span>
                {roleLabel[u.role]}, {u.email}
              </span>
              {seed.users.some(s => s.id === u.id) ? (
                <span className="text-slate-500">Demo account</span>
              ) : (
                <button
                  className="text-red-600"
                  onClick={() =>
                    confirm(`Delete ${u.name}?`) &&
                    update(d => ({ users: d.users.filter(x => x.id !== u.id) }), `Deleted ${u.name}`)
                  }
                >
                  Delete
                </button>
              )}
            </li>
          ))}
      </ul>
    </div>
  )
}
