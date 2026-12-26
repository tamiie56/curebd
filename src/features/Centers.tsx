import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCure } from '../context/CureContext'
import { Page } from './common'

const centers = [
  ['Diabetes Center', 'Medicine', 'Blood sugar tests, diet counseling, foot care'],
  ['Pain & Physiotherapy', 'Orthopedics', 'Pain clinic, physiotherapy, rehabilitation'],
  ['Child Development Centre', 'Pediatrics', 'Growth checks, developmental screening, therapy'],
  ['Dental Center', 'Dental', 'Check-up, filling, root canal, cleaning']
]
export default function Centers() {
  const { db } = useCure()
  const [pick, setPick] = useState('All')
  return (
    <Page title="Specialized centres">
      <select
        aria-label="Centre"
        className="field !w-72"
        value={pick}
        onChange={e => setPick(e.target.value)}
      >
        {['All', ...centers.map(c => c[0])].map(c => (
          <option key={c}>{c}</option>
        ))}
      </select>
      <div className="grid gap-4 md:grid-cols-2">
        {centers
          .filter(c => pick === 'All' || c[0] === pick)
          .map(([n, dep, services]) => (
            <article key={n} className="panel space-y-2">
              <h2 className="text-xl font-bold">{n}</h2>
              <p>{services}</p>
              {db.doctors
                .filter(d => d.specialty === dep)
                .map(d => (
                  <p key={d.id} className="flex items-center justify-between gap-2 border-t pt-2">
                    <span>{d.name}</span>
                    <Link className="btn" to={`/book-appointment?doctor=${d.id}`}>
                      Book
                    </Link>
                  </p>
                ))}
            </article>
          ))}
      </div>
    </Page>
  )
}
