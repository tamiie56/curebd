import { useLang } from '../../../lang'
import { Link, useLocation } from 'react-router-dom'
import { useCure } from '../../../context/CureContext'
import { today } from '../../../utils'
import Appointments from './Appointments'
import Records from './Records'
import Orders from './Orders'
import Profile from './Profile'
export default function Patient() {
  const { db, user } = useCure()
  const { t } = useLang()
  const page = useLocation().pathname.split('/')[2]
  if (page === 'appointments') return <Appointments />
  if (page === 'records') return <Records />
  if (page === 'orders') return <Orders />
  if (page === 'profile') return <Profile />
  const since = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10)
  const cards: [string, string, string[]][] = [
    [
      'Upcoming appointments',
      'appointments',
      db.appointments
        .filter(
          a =>
            a.patientId === user?.id && a.date >= today() && a.status !== 'Cancelled' && a.status !== 'Done'
        )
        .map(
          a =>
            `${a.token ? `Token ${a.token}` : 'Token pending'}: ${db.doctors.find(d => d.id === a.doctorId)?.name}, ${a.date}, ${a.time}`
        )
    ],
    [
      'Active prescriptions',
      'records',
      db.prescriptions
        .filter(r => r.patientId === user?.id && r.date >= since)
        .map(r => `${r.date}: ${r.medicines}`)
    ],
    [
      'Latest lab reports',
      'records',
      db.labTests
        .filter(l => l.patientId === user?.id)
        .slice(-3)
        .reverse()
        .map(l => `${l.test}: ${l.result ?? l.status}`)
    ],
    [
      'Active medicine orders',
      'orders',
      db.orders
        .filter(o => o.patientId === user?.id && o.status !== 'DELIVERED' && o.status !== 'CANCELLED')
        .map(o => `${o.id}: ${o.status.replace(/_/g, ' ').toLowerCase()}`)
    ]
  ]
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold">
        {t('Hello,')} {user?.name}
      </h1>
      <div className="grid gap-4 lg:grid-cols-2">
        {cards.map(([title, to, rows]) => (
          <section key={title} className="panel">
            <div className="flex justify-between">
              <h2 className="font-bold">{title}</h2>
              <Link className="text-sm text-primary" to={`/patient/${to}`}>
                View all
              </Link>
            </div>
            {rows.map((r, i) => (
              <p key={i} className="border-t py-2 text-sm">
                {r}
              </p>
            ))}
            {!rows.length && <p className="py-2 text-sm text-slate-500">Nothing here yet.</p>}
          </section>
        ))}
      </div>
      <Link to="/book-appointment" className="btn inline-block">
        Book Appointment
      </Link>
    </div>
  )
}
