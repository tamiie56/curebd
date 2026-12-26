import { useCure } from '../context/CureContext'
import { type Application } from '../data/hospital'
import { id, read, Field } from './common'

export default function CareersAdmin() {
  const { db, update } = useCure()
  return (
    <div className="space-y-4">
      <form
        className="panel grid gap-3 md:grid-cols-4"
        onSubmit={e => {
          const v = read(e)
          update(
            d => ({
              jobOpenings: [...d.jobOpenings, { id: id(), title: v.title, dept: v.dept, detail: v.detail }]
            }),
            'Job posted'
          )
        }}
      >
        <Field name="title" label="Job title" />
        <Field name="dept" label="Department" />
        <Field name="detail" label="Details" />
        <button className="btn self-end">Post job</button>
      </form>
      <ul className="panel divide-y">
        {db.jobOpenings.map(j => (
          <li key={j.id} className="flex justify-between py-2">
            {j.title}
            <button
              className="btn !bg-red-700"
              onClick={() =>
                update(d => ({ jobOpenings: d.jobOpenings.filter(x => x.id !== j.id) }), 'Job removed')
              }
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
      <ul className="panel divide-y">
        {!db.jobApplications.length && <li>No applications yet.</li>}
        {db.jobApplications.map(a => (
          <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
            <span>
              <b>{a.name}</b>, {a.role}
              <br />
              {a.phone}, {a.email}
              <br />
              {a.note}
            </span>
            <select
              aria-label={`Status of ${a.name}`}
              className="field !w-44"
              value={a.status}
              onChange={e =>
                update(
                  d => ({
                    jobApplications: d.jobApplications.map(x =>
                      x.id === a.id ? { ...x, status: e.target.value as Application['status'] } : x
                    )
                  }),
                  'Application updated'
                )
              }
            >
              {['NEW', 'SHORTLISTED', 'REJECTED'].map(s => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </li>
        ))}
      </ul>
    </div>
  )
}
