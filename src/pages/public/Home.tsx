import { useLang } from '../../lang'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { animate, motion } from 'framer-motion'
import { HeartPulse, Brain, Baby, Bone, Flower2, Smile, FlaskConical, Siren, Star, Search } from 'lucide-react'
import { useCure } from '../../context/CureContext'
import { nextSlot } from '../../utils'
import { tk } from '../../components/ui'
import AmbulanceModal from '../../components/AmbulanceModal'
import FeedbackBox from '../../components/FeedbackBox'
import Footer from '../../components/Footer'

const departments = [['Cardiology', HeartPulse, 'Heart and blood pressure'], ['Neurology', Brain, 'Brain and nerves'], ['Pediatrics', Baby, 'Child health'], ['Orthopedics', Bone, 'Bones and joints'],
  ['Gynecology', Flower2, 'Women’s health'], ['Dental', Smile, 'Teeth and gums'], ['Pathology Lab', FlaskConical, 'Blood and urine tests'], ['Emergency ICU', Siren, 'Open 24 hours']] as const
const packages = [['Basic health check', 'CBC, blood sugar, urine', 1200], ['Heart care', 'Lipid profile, ECG, troponin', 3200], ['Diabetes care', 'HbA1c, fasting sugar, creatinine', 1800]] as const
const quotes = [['Booking took two minutes and I got my token at home.', 'Rumana, Mirpur'], ['My father’s reports and medicine stayed in one place.', 'Fahim, Chattogram'], ['I found a child specialist the same week.', 'Sadia, Sylhet']]
function Count({ to }: { to: number }) {
  const [n, setN] = useState(0)
  useEffect(() => animate(0, to, { duration: 1.4, onUpdate: v => setN(Math.round(v)) }).stop, [to])
  return <>{n}+</>
}
export default function Home() {
  const { db, user, requestTest } = useCure()
  const { t } = useLang()
  const go = useNavigate()
  const [spec, setSpec] = useState('All')
  const [q, setQ] = useState('')
  const [sos, setSos] = useState(false)
  const [asked, setAsked] = useState('')
  const has = (s: string) => s.toLowerCase().includes(q.trim().toLowerCase())
  const results = q.trim() ? [
    ...db.doctors.filter(d => has(d.name + ' ' + d.specialty)).map(d => [d.name, d.specialty, `/book-appointment?doctor=${d.id}`]),
    ...db.medicines.filter(m => has(m.name + ' ' + m.generic)).map(m => [m.name, m.generic, `/pharmacy?q=${encodeURIComponent(m.name)}`])].slice(0, 6) : []
  const openDept = (d: string) => {
    if (d === 'Emergency ICU') return setSos(true)
    if (d === 'Pathology Lab') return go('/#lab')
    setSpec(d); go('/#doctors')
  }
  const h2 = 'mb-5 text-2xl font-extrabold md:text-3xl'
  return <><main>
    <section className="bg-gradient-to-br from-white via-white to-primary/15"><div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 lg:grid-cols-[1.4fr_1fr]"><div className="min-w-0">
      <h1 className="text-4xl font-extrabold leading-tight md:text-5xl">{t('Care that reaches you, from chamber to doorstep')}</h1>
      <svg viewBox="0 0 600 60" aria-hidden className="my-4 w-full max-w-2xl fill-none stroke-accent" strokeWidth="3"><motion.path d="M0 30H180l15-20 20 40 18-48 20 38 12-10H600" {...({ initial: { pathLength: 0 }, animate: { pathLength: 1 } } as object)} transition={{ duration: 2 }} /></svg>
      <div className="relative max-w-xl"><Search size={18} className="absolute left-4 top-3.5 text-slate-400" />
        <input className="field !pl-11" aria-label="Search" placeholder={t('Search doctor, specialty or medicine')} value={q} onChange={e => setQ(e.target.value)} />
        {q.trim() && <ul className="panel absolute inset-x-0 z-30 mt-1 !p-2 shadow-xl">{results.map(([n, s, to]) => <li key={to}><Link to={to} className="flex justify-between rounded-lg p-2 hover:bg-ice"><b>{n}</b><span className="text-slate-500">{s}</span></Link></li>)}
          {!results.length && <li className="p-2">Nothing matched. Try a specialty or generic name.</li>}</ul>}</div>
      <div className="mt-5 flex flex-wrap gap-3"><Link to="/book-appointment" className="btn">{t('Book a Doctor')}</Link><Link to="/pharmacy" className="btn !bg-accent">{t('Order Medicine')}</Link><button onClick={() => setSos(true)} className="btn !bg-red-600">Emergency Ambulance</button></div>
      <dl className="mt-10 flex flex-wrap gap-10">{([['24/7', 'Emergency'], [<Count to={50} />, 'Specialists'], [<Count to={1000} />, 'Medicines']] as const).map(([v, l]) => <div key={l} className="flex flex-col-reverse"><dt className="text-slate-500">{l}</dt><dd className="text-3xl font-extrabold text-primary">{v}</dd></div>)}</dl></div>
      <aside className="panel hidden shadow-xl lg:block"><h2 className="mb-2 font-extrabold">{t('Featured doctors')}</h2><ul className="divide-y">{db.doctors.slice(0, 4).map(d => <li key={d.id} className="flex items-center justify-between gap-3 py-3">
        <div className="min-w-0"><p className="truncate font-bold">{d.name}</p><p className="text-sm text-slate-500">{d.specialty}, {nextSlot(d, db.appointments)}</p></div><Link to={`/book-appointment?doctor=${d.id}`} className="btn shrink-0 !px-4 !py-1.5">{t('Book')}</Link></li>)}</ul></aside>
    </div></section>
    <div className="mx-auto max-w-6xl space-y-14 px-4 py-12">
      <section id="departments"><h2 className={h2}>{t('Departments and services')}</h2><div className="grid grid-cols-2 gap-4 md:grid-cols-4">{departments.map(([n, Icon, text], i) =>
        <motion.button key={n} onClick={() => openDept(n)} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: (i % 4) * 0.08 }} whileHover={{ y: -4 }} className="panel text-left">
          <Icon className="mb-3 text-primary" size={30} /><p className="font-bold">{n}</p><p className="text-sm text-slate-500">{text}</p></motion.button>)}</div></section>
      <section id="doctors"><h2 className={h2}>{t('Featured doctors')}</h2>
        <div className="mb-5 flex flex-wrap gap-2">{['All', ...new Set(db.doctors.map(d => d.specialty))].map(s => <button key={s} onClick={() => setSpec(s)} className={`rounded-full px-4 py-1.5 text-sm ${spec === s ? 'bg-ink text-white' : 'bg-white'}`}>{s}</button>)}</div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{db.doctors.filter(d => spec === 'All' || d.specialty === spec).map(d => <motion.article layout key={d.id} className="panel flex flex-col">
          <div className="flex items-center gap-3">{d.photo ? <img src={d.photo} alt={d.name} className="h-16 w-16 rounded-full object-cover" /> : <span aria-hidden className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-primary/10 text-xl font-extrabold text-primary">{d.name.replace('Dr. ', '').split(' ').map(w => w[0]).join('')}</span>}
            <div><h3 className="font-bold">{d.name}</h3><p className="text-sm text-slate-500">{d.degree}, {d.specialty}</p><p className="flex items-center gap-1 text-sm"><Star size={14} className="fill-amber-400 text-amber-400" />{d.rating}</p></div></div>
          <p className="mt-4 text-sm">Next: <b>{nextSlot(d, db.appointments)}</b></p>
          <div className="mt-auto flex items-center justify-between pt-3"><b className="text-lg">{tk(d.fee)}</b><Link to={`/book-appointment?doctor=${d.id}`} className="btn">{t('Book Now')}</Link></div></motion.article>)}</div></section>
      <section id="lab"><h2 className={h2}>{t('Lab test packages')}</h2><div className="grid gap-4 md:grid-cols-3">{packages.map(([n, t, p]) => <div key={n} className="panel flex flex-col gap-4">
        <div><p className="font-bold">{n}</p><p className="text-sm text-slate-500">{t}</p></div><div className="mt-auto flex items-center justify-between gap-4"><b className="text-lg">{tk(p)}</b>
          <button className="btn" disabled={asked === n} onClick={() => { if (user?.role !== 'PATIENT') return go('/auth'); requestTest(n, p); setAsked(n) }}>{asked === n ? 'Requested' : 'Request test'}</button></div></div>)}</div></section>
      <section id="about"><h2 className={h2}>About CureBD</h2><p className="max-w-2xl text-slate-600">CureBD brings doctor visits, lab tests, admission and medicine into one record, so patients and hospital staff see the same information.</p>
        <div className="mt-8 grid gap-4 md:grid-cols-3">{quotes.map(([t, w]) => <figure key={w} className="panel"><blockquote>“{t}”</blockquote><figcaption className="mt-3 text-sm text-slate-500">{w} (sample)</figcaption></figure>)}</div></section>
    </div></main><FeedbackBox /><Footer />{sos && <AmbulanceModal onClose={() => setSos(false)} />}</>
}
