import { useState, type FormEvent } from 'react'
import { useCure } from '../../../context/CureContext'
import type { Patient } from '../../../types'
export default function Profile() {
  const { db, user, update } = useCure()
  const [msg, setMsg] = useState('')
  const me: Patient = db.patients.find(p => p.id === user?.id) ?? { id: user!.id, name: user!.name }
  const put = (p: Patient, label: string) =>
    update(
      d => ({
        patients: [...d.patients.filter(x => x.id !== p.id), p],
        users: d.users.map(u => (u.id === p.id ? { ...u, name: p.name, phone: p.phone } : u))
      }),
      label
    )
  const read = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    return Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>
  }
  const fields = [
    ['name', 'Full name'],
    ['phone', 'Mobile'],
    ['blood', 'Blood group'],
    ['allergies', 'Allergies'],
    ['emergency', 'Emergency contact'],
    ['address', 'Delivery address']
  ] as const
  return (
    <div className="grid items-start gap-4 lg:grid-cols-2">
      <h1 className="text-2xl font-extrabold lg:col-span-2">Profile and family</h1>
      <form
        className="panel space-y-3"
        onSubmit={e => {
          put({ ...me, ...read(e) }, 'Profile updated')
          setMsg('Profile saved.')
        }}
      >
        {fields.map(([k, label]) => (
          <label key={k} className="block text-sm font-medium">
            {label}
            <input name={k} required={k === 'name'} defaultValue={me[k]} className="field" />
          </label>
        ))}
        <button className="btn">Save profile</button>
        {msg && (
          <p role="status" className="text-sm">
            {msg}
          </p>
        )}
      </form>
      <section className="panel space-y-2">
        <h2 className="font-bold">Family members</h2>
        {me.family?.map((f, i) => (
          <p key={i} className="flex justify-between border-t py-2 text-sm">
            <span>
              {f.name}, {f.relation}, {f.blood || 'blood group not set'}
            </span>
            <button
              className="text-red-600"
              onClick={() =>
                put({ ...me, family: me.family!.filter((_, x) => x !== i) }, 'Family member removed')
              }
            >
              Remove
            </button>
          </p>
        ))}
        <form
          className="grid gap-2 sm:grid-cols-4"
          onSubmit={e => {
            const f = read(e)
            put(
              {
                ...me,
                family: [...(me.family ?? []), { name: f.name, relation: f.relation, blood: f.blood }]
              },
              'Family member added'
            )
            e.currentTarget.reset()
          }}
        >
          <input required name="name" placeholder="Name" className="field" />
          <input required name="relation" placeholder="Relation" className="field" />
          <input name="blood" placeholder="Blood group" className="field" />
          <button className="btn">Add member</button>
        </form>
      </section>
    </div>
  )
}
