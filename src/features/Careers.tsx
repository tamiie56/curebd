import { useState } from 'react'
import { useCure } from '../context/CureContext'
import { id, read, Page, Field } from './common'

export default function Careers() {
  const { db, update } = useCure()
  const [role, setRole] = useState('')
  const [sent, setSent] = useState(false)
  return (
    <Page title="Careers">
      <div className="grid gap-4 md:grid-cols-2">
        {db.jobOpenings.map(j => (
          <article key={j.id} className="panel">
            <h2 className="text-xl font-bold">{j.title}</h2>
            <p className="text-sm">{j.dept}</p>
            <p className="my-2">{j.detail}</p>
            <button
              className="btn"
              onClick={() => {
                setRole(j.title)
                setSent(false)
              }}
            >
              Apply
            </button>
          </article>
        ))}
      </div>
      {!db.jobOpenings.length && <p>No open positions right now.</p>}
      {role &&
        (sent ? (
          <p role="status">Application received.</p>
        ) : (
          <form
            key={role}
            className="panel grid gap-3 md:grid-cols-2"
            onSubmit={e => {
              const v = read(e)
              update(
                d => ({
                  jobApplications: [
                    {
                      id: id(),
                      name: v.name,
                      phone: v.phone,
                      email: v.email,
                      role,
                      note: v.note,
                      status: 'NEW'
                    },
                    ...d.jobApplications
                  ]
                }),
                `Job application: ${role}`
              )
              setSent(true)
            }}
          >
            <h2 className="font-bold md:col-span-2">Apply for {role}</h2>
            <Field name="name" label="Name" />
            <Field name="phone" label="Phone" type="tel" />
            <Field name="email" label="Email" type="email" />
            <Field name="note" label="Experience / note" />
            <button className="btn">Submit application</button>
          </form>
        ))}
    </Page>
  )
}
