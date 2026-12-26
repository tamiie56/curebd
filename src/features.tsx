import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useCure } from './context/CureContext'
import { branchIdsFor, type Application, type Notice } from './data/hospital'
import { tk } from './components/ui'
const id = () => Date.now().toString(36)
const read = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); const form = e.currentTarget; const v = Object.fromEntries(new FormData(form)) as Record<string, string>; form.reset(); return v }
const Page = ({ title, children }: { title: string; children: React.ReactNode }) => <main className="mx-auto max-w-6xl space-y-6 px-4 py-10"><h1 className="text-3xl font-bold">{title}</h1>{children}</main>
const Field = ({ name, label, type = 'text', required = true }: { name: string; label: string; type?: string; required?: boolean }) => <label className="text-sm font-semibold">{label}<input name={name} type={type} required={required} className="field" /></label>

export function Branches() {
  const { db } = useCure()
  return <Page title="Our branches"><div className="grid gap-4 md:grid-cols-3">{db.branches.map(b => <article key={b.id} className="panel space-y-1"><h2 className="text-xl font-bold">{b.name}</h2><p>{b.address}</p><p>Hotline: {b.hotline || 'Not added yet'}</p><p className="text-sm text-slate-600">{b.services}</p>
    <p className="text-sm">{db.doctors.filter((d, i) => branchIdsFor(d, i).includes(b.id)).length} doctors</p><Link className="btn inline-block" to="/book-appointment">Book appointment</Link></article>)}</div></Page>
}
export function Surgery() {
  const { db, update } = useCure()
  const [pick, setPick] = useState(''); const [sent, setSent] = useState(false)
  return <Page title="Surgery packages"><p className="text-sm text-slate-600">Demo estimates. The final cost is confirmed after counseling.</p>
    <div className="grid gap-4 md:grid-cols-3">{db.surgeryPackages.map(s => <article key={s.id} className="panel flex flex-col gap-2"><h2 className="text-xl font-bold">{s.name}</h2><p>{s.department}</p><b className="text-2xl">{tk(s.price)}</b><p className="text-sm">{s.includes}</p>
      <button className="btn mt-auto" onClick={() => { setPick(s.name); setSent(false) }}>Request Counseling</button>
      {pick === s.name && (sent ? <p role="status">Request sent. We will call you.</p> : <form className="space-y-2" onSubmit={e => { const v = read(e); update(d => ({ callbacks: [{ id: id(), name: v.name, phone: v.phone, about: s.name, at: new Date().toISOString() }, ...d.callbacks] }), `Counseling requested: ${s.name}`); setSent(true) }}><Field name="name" label="Name" /><Field name="phone" label="Phone" type="tel" /><button className="btn">Send request</button></form>)}</article>)}</div></Page>
}
const centers = [['Diabetes Center', 'Medicine', 'Blood sugar tests, diet counseling, foot care'], ['Pain & Physiotherapy', 'Orthopedics', 'Pain clinic, physiotherapy, rehabilitation'], ['Child Development Centre', 'Pediatrics', 'Growth checks, developmental screening, therapy'], ['Dental Center', 'Dental', 'Check-up, filling, root canal, cleaning']]
export function Centers() {
  const { db } = useCure()
  const [pick, setPick] = useState('All')
  return <Page title="Specialized centres"><select aria-label="Centre" className="field !w-72" value={pick} onChange={e => setPick(e.target.value)}>{['All', ...centers.map(c => c[0])].map(c => <option key={c}>{c}</option>)}</select>
    <div className="grid gap-4 md:grid-cols-2">{centers.filter(c => pick === 'All' || c[0] === pick).map(([n, dep, services]) => <article key={n} className="panel space-y-2"><h2 className="text-xl font-bold">{n}</h2><p>{services}</p>
      {db.doctors.filter(d => d.specialty === dep).map(d => <p key={d.id} className="flex items-center justify-between gap-2 border-t pt-2"><span>{d.name}</span><Link className="btn" to={`/book-appointment?doctor=${d.id}`}>Book</Link></p>)}</article>)}</div></Page>
}
export function Careers() {
  const { db, update } = useCure()
  const [role, setRole] = useState(''); const [sent, setSent] = useState(false)
  return <Page title="Careers"><div className="grid gap-4 md:grid-cols-2">{db.jobOpenings.map(j => <article key={j.id} className="panel"><h2 className="text-xl font-bold">{j.title}</h2><p className="text-sm">{j.dept}</p><p className="my-2">{j.detail}</p><button className="btn" onClick={() => { setRole(j.title); setSent(false) }}>Apply</button></article>)}</div>
    {!db.jobOpenings.length && <p>No open positions right now.</p>}
    {role && (sent ? <p role="status">Application received.</p> : <form key={role} className="panel grid gap-3 md:grid-cols-2" onSubmit={e => { const v = read(e); update(d => ({ jobApplications: [{ id: id(), name: v.name, phone: v.phone, email: v.email, role, note: v.note, status: 'NEW' }, ...d.jobApplications] }), `Job application: ${role}`); setSent(true) }}>
      <h2 className="font-bold md:col-span-2">Apply for {role}</h2><Field name="name" label="Name" /><Field name="phone" label="Phone" type="tel" /><Field name="email" label="Email" type="email" /><Field name="note" label="Experience / note" /><button className="btn">Submit application</button></form>)}</Page>
}
export function News() {
  const { db } = useCure()
  const [open, setOpen] = useState('')
  return <Page title="News and health magazine">{db.articles.map(a => <article key={a.id} className="panel"><p className="text-sm text-slate-600">{a.type}, {a.date}</p><h2 className="text-xl font-bold">{a.title}</h2>{open === a.id && <p className="my-3 whitespace-pre-line">{a.body}</p>}<button className="btn mt-2" onClick={() => setOpen(open === a.id ? '' : a.id)}>{open === a.id ? 'Close' : 'Read'}</button></article>)}</Page>
}
export function CareersAdmin() {
  const { db, update } = useCure()
  return <div className="space-y-4"><form className="panel grid gap-3 md:grid-cols-4" onSubmit={e => { const v = read(e); update(d => ({ jobOpenings: [...d.jobOpenings, { id: id(), title: v.title, dept: v.dept, detail: v.detail }] }), 'Job posted') }}><Field name="title" label="Job title" /><Field name="dept" label="Department" /><Field name="detail" label="Details" /><button className="btn self-end">Post job</button></form>
    <ul className="panel divide-y">{db.jobOpenings.map(j => <li key={j.id} className="flex justify-between py-2">{j.title}<button className="btn !bg-red-700" onClick={() => update(d => ({ jobOpenings: d.jobOpenings.filter(x => x.id !== j.id) }), 'Job removed')}>Remove</button></li>)}</ul>
    <ul className="panel divide-y">{!db.jobApplications.length && <li>No applications yet.</li>}{db.jobApplications.map(a => <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-2"><span><b>{a.name}</b>, {a.role}<br />{a.phone}, {a.email}<br />{a.note}</span>
      <select aria-label={`Status of ${a.name}`} className="field !w-44" value={a.status} onChange={e => update(d => ({ jobApplications: d.jobApplications.map(x => x.id === a.id ? { ...x, status: e.target.value as Application['status'] } : x) }), 'Application updated')}>{['NEW', 'SHORTLISTED', 'REJECTED'].map(s => <option key={s}>{s}</option>)}</select></li>)}</ul></div>
}
export function AdminExtras({ path }: { path: string }) {
  const { db, update } = useCure()
  const n = db.noticeBanner
  const set = (p: Partial<Notice>) => update(d => ({ noticeBanner: { ...d.noticeBanner, ...p } }), 'Notice banner updated')
  if (path === '/admin/settings') return <section className="panel mt-4 space-y-3"><h2 className="font-bold">Urgent notice banner</h2><label className="flex gap-2"><input type="checkbox" checked={n.enabled} onChange={e => set({ enabled: e.target.checked })} />Show on website</label><input aria-label="Notice text" className="field" value={n.text} onChange={e => set({ text: e.target.value })} />
    <select aria-label="Notice type" className="field !w-40" value={n.type} onChange={e => set({ type: e.target.value as Notice['type'] })}>{['info', 'warning', 'promo'].map(t => <option key={t}>{t}</option>)}</select></section>
  if (path !== '/admin' && path !== '/receptionist') return null
  return <div className="mt-4 space-y-4"><section className="panel"><h2 className="font-bold">Counseling callback queue</h2>{!db.callbacks.filter(c => !c.done).length && <p>No pending requests.</p>}{db.callbacks.filter(c => !c.done).map(c => <p key={c.id} className="flex items-center justify-between gap-2 border-t py-2"><span><b>{c.name}</b>, {c.phone}: {c.about}</span><button className="btn" onClick={() => update(d => ({ callbacks: d.callbacks.map(x => x.id === c.id ? { ...x, done: true } : x) }), 'Callback done')}>Called</button></p>)}</section>
    {path === '/admin' && <><section className="panel space-y-3"><h2 className="font-bold">Branches</h2>{db.branches.map(b => <div key={b.id} className="grid gap-2 md:grid-cols-5">{(['name', 'address', 'hotline', 'services'] as const).map(k => <input key={k} aria-label={`${b.name} ${k}`} placeholder={k} className="field" value={b[k]} onChange={e => update(d => ({ branches: d.branches.map(x => x.id === b.id ? { ...x, [k]: e.target.value } : x) }), 'Branch updated')} />)}<button className="btn !bg-red-700" onClick={() => update(d => ({ branches: d.branches.filter(x => x.id !== b.id) }), 'Branch removed')}>Delete</button></div>)}
      <button className="btn" onClick={() => update(d => ({ branches: [...d.branches, { id: id(), name: 'New branch', address: '', hotline: '', services: '' }] }), 'Branch added')}>Add branch</button></section>
    <section className="panel space-y-3"><h2 className="font-bold">News articles</h2><form className="grid gap-2 md:grid-cols-4" onSubmit={e => { const v = read(e); update(d => ({ articles: [{ id: id(), title: v.title, type: v.type, body: v.body, date: new Date().toISOString().slice(0, 10) }, ...d.articles] }), 'Article added') }}><Field name="title" label="Title" /><Field name="type" label="Type (News / Health tip)" /><Field name="body" label="Text" /><button className="btn self-end">Add</button></form>
      {db.articles.map(a => <p key={a.id} className="flex justify-between border-t pt-2">{a.title}<button className="btn !bg-red-700" onClick={() => update(d => ({ articles: d.articles.filter(x => x.id !== a.id) }), 'Article deleted')}>Delete</button></p>)}</section></>}</div>
}
