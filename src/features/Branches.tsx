import { Link } from 'react-router-dom'
import { useCure } from '../context/CureContext'
import { branchIdsFor } from '../data/hospital'
import { Page } from './common'

export default function Branches() {
  const { db } = useCure()
  return (
    <Page title="Our branches">
      <div className="grid gap-4 md:grid-cols-3">
        {db.branches.map(b => (
          <article key={b.id} className="panel space-y-1">
            <h2 className="text-xl font-bold">{b.name}</h2>
            <p>{b.address}</p>
            <p>Hotline: {b.hotline || 'Not added yet'}</p>
            <p className="text-sm text-slate-600">{b.services}</p>
            <p className="text-sm">
              {db.doctors.filter((d, i) => branchIdsFor(d, i).includes(b.id)).length} doctors
            </p>
            <Link className="btn inline-block" to="/book-appointment">
              Book appointment
            </Link>
          </article>
        ))}
      </div>
    </Page>
  )
}
