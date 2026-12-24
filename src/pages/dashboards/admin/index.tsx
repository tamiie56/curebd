import { useLocation } from 'react-router-dom'
import { useCure } from '../../../context/CureContext'
import { tk } from '../../../components/ui'
import BedGrid from '../../../components/BedGrid'
import { today } from '../../../utils'
import Team from './Team'
import Billing from './Billing'
export default function Admin() {
  const { db, reset, switchRole } = useCure()
  const page = useLocation().pathname.split('/')[2]
  if (page === 'team') return <Team />
  if (page === 'billing') return <Billing />
  if (page === 'beds') return <BedGrid />
  if (page === 'settings') return <div className="panel max-w-md"><h1 className="text-2xl font-extrabold">Settings</h1><p className="my-3">This deletes every change saved in this browser.</p>
    <button className="btn !bg-red-600" onClick={() => { if (confirm('Reset all demo data?')) { reset(); switchRole('ADMIN') } }}>Reset Demo Data</button></div>
  const paid = (word: string) => db.invoices.filter(i => i.paid && i.title.startsWith(word)).reduce((s, i) => s + i.amount, 0)
  const sales = db.orders.filter(o => o.status !== 'CANCELLED').reduce((s, o) => s + o.total, 0) + db.sales.reduce((s, x) => s + x.total, 0)
  const hospital = db.invoices.filter(i => i.paid).reduce((s, i) => s + i.amount, 0)
  const bars = [['Consultation', paid('Consultation')], ['Lab', paid('Lab')], ['Admission', paid('Admission')], ['Pharmacy', sales]] as const
  const max = Math.max(1, ...bars.map(b => b[1]))
  return <div className="space-y-5"><h1 className="text-2xl font-extrabold">Executive dashboard</h1>
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-5">{[['Today’s appointments', db.appointments.filter(a => a.date === today() && a.status !== 'Cancelled').length], ['Admitted patients', db.admissions.filter(a => !a.discharged).length], ['Available beds', db.beds.filter(b => b.status === 'Available').length], ['Pharmacy sales', tk(sales)], ['Total revenue', tk(hospital + sales)]].map(([k, v]) =>
      <div key={k} className="panel"><dt className="text-sm text-slate-500">{k}</dt><dd className="text-2xl font-extrabold">{v}</dd></div>)}</dl>
    <section className="panel space-y-3"><h2 className="font-bold">Revenue by source</h2>{bars.map(([k, v]) => <div key={k} className="grid grid-cols-[7rem_1fr_5rem] items-center gap-3 text-sm"><span>{k}</span>
      <div className="h-4 rounded-full bg-ice"><div className="h-4 rounded-full bg-gradient-to-r from-primary to-accent" style={{ width: `${v / max * 100}%` }} /></div><b>{tk(v)}</b></div>)}</section>
    <section className="panel"><h2 className="mb-2 font-bold">Recent activity</h2>{db.logs.slice(0, 8).map(l => <p key={l.id} className="border-t py-2 text-sm">{l.text} <span className="text-slate-500">{new Date(l.at).toLocaleString('en-GB')}</span></p>)}{!db.logs.length && <p>No activity yet.</p>}</section></div>
}
