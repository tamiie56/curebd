import AdminExtras from '../../../features/AdminExtras'
import { Link, useLocation } from 'react-router-dom'
import { useCure } from '../../../context/CureContext'
import { tk } from '../../../components/ui'
import BedGrid from '../../../components/BedGrid'
import { today, usableUnits, BLOOD_GROUPS, LOW_STOCK } from '../../../utils'
import Team from './Team'
import Billing from './Billing'
import Backup from '../../../components/Backup'
import Theatre from './Theatre'
import HR from './HR'
import { Requests } from '../accounts/shared'
import { collected } from '../../../billing'
import BloodDesk from '../../../components/BloodDesk'
import AmbulanceDispatch from '../../../components/AmbulanceDispatch'
export default function Admin() {
  const { db, reset, switchRole } = useCure()
  const page = useLocation().pathname.split('/')[2]
  if (page === 'team') return <Team />
  if (page === 'billing') return <Billing />
  if (page === 'beds') return <BedGrid />
  if (page === 'hr') return <HR />
  if (page === 'approvals')
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-extrabold">Discount and refund approvals</h1>
        <Requests decide />
      </div>
    )
  if (page === 'ot') return <Theatre />
  if (page === 'blood-bank') return <BloodDesk />
  if (page === 'ambulance') return <AmbulanceDispatch />
  if (page === 'settings')
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-extrabold">Settings</h1>
        <div className="grid items-start gap-4 lg:grid-cols-2">
          <Backup />
          <div>
            <div className="panel">
              <h2 className="font-bold">Reset demo data</h2>
              <p className="my-3">This deletes every change saved in this browser.</p>
              <button
                className="btn !bg-red-600"
                onClick={() => {
                  if (confirm('Reset all demo data?')) {
                    reset()
                    switchRole('ADMIN')
                  }
                }}
              >
                Reset Demo Data
              </button>
            </div>
            <AdminExtras path="/admin/settings" />
          </div>
        </div>
      </div>
    )
  // money received: what patients paid plus claims the partner has settled
  const received = (i: (typeof db.invoices)[number]) =>
    collected(db, i) + (i.claim?.status === 'SETTLED' ? i.claim.covered : 0)
  const paid = (word: string) =>
    db.invoices.filter(i => i.title.startsWith(word)).reduce((s, i) => s + received(i), 0)
  const sales =
    db.orders.filter(o => o.status !== 'CANCELLED').reduce((s, o) => s + o.total, 0) +
    db.sales.reduce((s, x) => s + x.total, 0)
  const hospital = db.invoices.reduce((s, i) => s + received(i), 0)
  const bars = [
    ['Consultation', paid('Consultation')],
    ['Lab', paid('Lab')],
    ['Admission', paid('Admission')],
    ['Pharmacy', sales]
  ] as const
  const max = Math.max(1, ...bars.map(b => b[1]))
  const low = BLOOD_GROUPS.filter(g => usableUnits(db.bloodStock, g) < LOW_STOCK)
  const alerts = (
    [
      [
        db.approvals.filter(a => a.status === 'PENDING').length,
        'discount or refund request(s) to approve',
        '/admin/approvals'
      ],
      [
        db.ambulance.filter(a => a.status === 'REQUESTED').length,
        'ambulance call(s) waiting',
        '/admin/ambulance'
      ],
      [
        db.bloodRequests.filter(r => r.status === 'PENDING').length,
        'blood request(s) to approve',
        '/admin/blood-bank'
      ],
      [low.length, `blood group(s) low: ${low.join(', ')}`, '/admin/blood-bank'],
      [
        db.surgeries.filter(s => s.date === today() && s.status !== 'POSTPONED').length,
        'surgery(ies) today',
        '/admin/ot'
      ]
    ] as const
  ).filter(a => a[0] > 0)
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold">Executive dashboard</h1>
      {alerts.length > 0 && (
        <section className="panel flex flex-wrap items-center gap-x-6 gap-y-2 !border-red-300 text-sm">
          <h2 className="font-bold">Needs attention</h2>
          {alerts.map(([n, text, to]) => (
            <Link key={text} to={to} className="hover:text-primary">
              <b>{n}</b> {text}
            </Link>
          ))}
        </section>
      )}
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {[
          [
            'Today’s appointments',
            db.appointments.filter(a => a.date === today() && a.status !== 'Cancelled').length
          ],
          ['Admitted patients', db.admissions.filter(a => !a.discharged).length],
          ['Available beds', db.beds.filter(b => b.status === 'Available').length],
          ['Pharmacy sales', tk(sales)],
          ['Total revenue', tk(hospital + sales)]
        ].map(([k, v]) => (
          <div key={k} className="panel">
            <dt className="text-sm text-slate-500">{k}</dt>
            <dd className="text-2xl font-extrabold">{v}</dd>
          </div>
        ))}
      </dl>
      <section className="panel space-y-3">
        <h2 className="font-bold">Revenue by source</h2>
        {bars.map(([k, v]) => (
          <div key={k} className="grid grid-cols-[7rem_1fr_5rem] items-center gap-3 text-sm">
            <span>{k}</span>
            <div className="h-4 rounded-full bg-ice">
              <div
                className="h-4 rounded-full bg-gradient-to-r from-primary to-accent"
                style={{ width: `${(v / max) * 100}%` }}
              />
            </div>
            <b>{tk(v)}</b>
          </div>
        ))}
      </section>
      <section className="panel">
        <h2 className="mb-2 font-bold">Recent activity</h2>
        {db.logs
          .filter(l => !l.text.startsWith('Demo switch'))
          .slice(0, 8)
          .map(l => (
            <p key={l.id} className="border-t py-2 text-sm">
              {l.text} <span className="text-slate-500">{new Date(l.at).toLocaleString('en-GB')}</span>
            </p>
          ))}
        {!db.logs.length && <p>No activity yet.</p>}
      </section>
    </div>
  )
}
