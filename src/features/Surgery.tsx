import { useState } from 'react'
import { useCure } from '../context/CureContext'
import { tk } from '../components/ui'
import { id, read, Page, Field } from './common'

export default function Surgery() {
  const { db, update } = useCure()
  const [pick, setPick] = useState('')
  const [sent, setSent] = useState(false)
  return (
    <Page title="Surgery packages">
      <p className="text-sm text-slate-600">Demo estimates. The final cost is confirmed after counseling.</p>
      <div className="grid gap-4 md:grid-cols-3">
        {db.surgeryPackages.map(s => (
          <article key={s.id} className="panel flex flex-col gap-2">
            <h2 className="text-xl font-bold">{s.name}</h2>
            <p>{s.department}</p>
            <b className="text-2xl">{tk(s.price)}</b>
            <p className="text-sm">{s.includes}</p>
            <button
              className="btn mt-auto"
              onClick={() => {
                setPick(s.name)
                setSent(false)
              }}
            >
              Request Counseling
            </button>
            {pick === s.name &&
              (sent ? (
                <p role="status">Request sent. We will call you.</p>
              ) : (
                <form
                  className="space-y-2"
                  onSubmit={e => {
                    const v = read(e)
                    update(
                      d => ({
                        callbacks: [
                          {
                            id: id(),
                            name: v.name,
                            phone: v.phone,
                            about: s.name,
                            at: new Date().toISOString()
                          },
                          ...d.callbacks
                        ]
                      }),
                      `Counseling requested: ${s.name}`
                    )
                    setSent(true)
                  }}
                >
                  <Field name="name" label="Name" />
                  <Field name="phone" label="Phone" type="tel" />
                  <button className="btn">Send request</button>
                </form>
              ))}
          </article>
        ))}
      </div>
    </Page>
  )
}
