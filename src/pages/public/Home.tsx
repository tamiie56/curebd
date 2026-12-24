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
const initials = (name: string) => name.replace('Dr. ', '').split(' ').map(w => w[0]).join('')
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
  const h2 = 'text-3xl font-extrabold tracking-tight md:text-4xl'
  const wrap = 'mx-auto w-full max-w-6xl px-4'
  return <><main>
    <section className="hero flex items-center text-white"><div className={`${wrap} grid items-center gap-12 py-12 lg:grid-cols-[1.25fr_1fr]`}>
      <div className="min-w-0">
        <h1 className="text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl xl:text-7xl">{t('Care that reaches you, from chamber to doorstep')}</h1>
        <svg viewBox="0 0 600 60" aria-hidden className="my-6 w-full max-w-2xl fill-none stroke-accent" strokeWidth="3"><motion.path d="M0 30H180l15-20 20 40 18-48 20 38 12-10H600" {...({ initial: { pathLength: 0 }, animate: { pathLength: 1 } } as object)} transition={{ duration: 2 }} /></svg>
        <div className="relative max-w-2xl text-ink"><Search size={20} className="absolute left-5 top-[1.15rem] text-slate-400" />
          <input className="field !rounded-full !py-4 !pl-14 shadow-2xl" aria-label="Search" placeholder={t('Search doctor, specialty or medicine')} value={q} onChange={e => setQ(e.target.value)} />
          {q.trim() && <ul className="panel absolute inset-x-0 z-30 mt-2 !p-2 shadow-2xl">{results.map(([n, s, to]) => <li key={to}><Link to={to} className="flex justify-between rounded-lg p-2 hover:bg-ice"><b>{n}</b><span className="text-slate-500">{s}</span></Link></li>)}
            {!results.length && <li className="p-2">Nothing matched. Try a specialty or generic name.</li>}</ul>}</div>
        <div className="mt-6 flex flex-wrap gap-3"><Link to="/book-appointment" className="btn !px-7 !py-3.5">{t('Book a Doctor')}</Link><Link to="/pharmacy" className="btn !bg-accent !px-7 !py-3.5">{t('Order Medicine')}</Link><button onClick={() => setSos(true)} className="btn !bg-red-600 !px-7 !py-3.5">Emergency Ambulance</button></div>
        <dl className="mt-10 grid max-w-2xl grid-cols-3 divide-x divide-white/15 border-t border-white/15 pt-6">{([['24/7', 'Emergency'], [<Count to={50} />, 'Specialists'], [<Count to={1000} />, 'Medicines']] as const).map(([v, l]) => <div key={l} className="flex flex-col-reverse px-4 first:pl-0"><dt className="text-white/60">{l}</dt><dd className="text-3xl font-extrabold text-primary md:text-4xl">{v}</dd></div>)}</dl>
      </div>
      <aside className="panel hidden !p-7 text-ink shadow-2xl lg:block"><h2 className="mb-3 text-xl font-extrabold">{t('Featured doctors')}</h2><ul className="divide-y">{db.doctors.slice(0, 4).map(d => <li key={d.id} className="flex items-center gap-4 py-4">
        <span aria-hidden className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-primary/10 font-extrabold text-primary">{initials(d.name)}</span>
        <div className="min-w-0 flex-1"><p className="truncate font-bold">{d.name}</p><p className="truncate text-sm text-slate-500">{d.specialty}, {nextSlot(d, db.appointments)}</p></div><Link to={`/book-appointment?doctor=${d.id}`} className="btn shrink-0 !px-4 !py-2">{t('Book')}</Link></li>)}</ul></aside>
    </div></section>

    <section id="departments" className="py-20"><div className={wrap}><h2 className={`${h2} mb-8`}>{t('Departments and services')}</h2><div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{departments.map(([n, Icon, text], i) =>
      <motion.button key={n} onClick={() => openDept(n)} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: (i % 4) * 0.08 }} whileHover={{ y: -4 }} className="panel flex flex-col items-start gap-4 text-left hover:border-primary md:flex-row md:items-center">
        <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary"><Icon size={28} /></span><span><b className="block text-lg">{n}</b><span className="text-sm text-slate-500">{text}</span></span></motion.button>)}</div></div></section>

    <section id="doctors" className="bg-white py-20"><div className={wrap}>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4"><h2 className={h2}>{t('Featured doctors')}</h2>
        <div className="flex flex-wrap gap-2">{['All', ...new Set(db.doctors.map(d => d.specialty))].map(s => <button key={s} onClick={() => setSpec(s)} className={`rounded-full border px-4 py-2 text-sm font-medium ${spec === s ? 'border-ink bg-ink text-white' : 'border-slate-200'}`}>{s}</button>)}</div></div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{db.doctors.filter(d => spec === 'All' || d.specialty === spec).map(d => <motion.article layout key={d.id} className="panel flex flex-col gap-4 hover:shadow-xl">
        <div className="flex items-center gap-4">{d.photo ? <img src={d.photo} alt={d.name} className="h-16 w-16 rounded-2xl object-cover" /> : <span aria-hidden className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-primary/10 text-xl font-extrabold text-primary">{initials(d.name)}</span>}
          <div className="min-w-0"><h3 className="text-lg font-bold">{d.name}</h3><p className="text-sm text-slate-500">{d.degree}, {d.specialty}</p></div></div>
        <div className="flex items-center justify-between rounded-xl bg-ice px-4 py-3 text-sm"><span>Next: <b>{nextSlot(d, db.appointments)}</b></span><span className="flex items-center gap-1 font-bold"><Star size={14} className="fill-amber-400 text-amber-400" />{d.rating}</span></div>
        <div className="mt-auto flex items-center justify-between"><b className="text-2xl">{tk(d.fee)}</b><Link to={`/book-appointment?doctor=${d.id}`} className="btn">{t('Book Now')}</Link></div></motion.article>)}</div></div></section>

    <section id="lab" className="py-20"><div className={wrap}><h2 className={`${h2} mb-8`}>{t('Lab test packages')}</h2><div className="grid gap-5 md:grid-cols-3">{packages.map(([n, text, p]) => <div key={n} className="panel flex flex-col gap-4 !p-7 hover:shadow-xl">
      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-accent/15 text-accent"><FlaskConical size={24} /></span>
      <div><p className="text-xl font-bold">{n}</p><p className="text-slate-500">{text}</p></div>
      <div className="mt-auto flex items-center justify-between gap-4 border-t pt-4"><b className="text-2xl">{tk(p)}</b>
        <button className="btn" disabled={asked === n} onClick={() => { if (user?.role !== 'PATIENT') return go('/auth'); requestTest(n, p); setAsked(n) }}>{asked === n ? 'Requested' : 'Request test'}</button></div></div>)}</div></div></section>

    <section id="about" className="bg-white py-20"><div className={`${wrap} grid gap-10 lg:grid-cols-[1fr_2fr]`}><div><h2 className={`${h2} mb-4`}>About CureBD</h2><p className="text-lg text-slate-600">CureBD brings doctor visits, lab tests, admission and medicine into one record, so patients and hospital staff see the same information.</p></div>
      <div className="grid gap-5 md:grid-cols-3">{quotes.map(([text, w]) => <figure key={w} className="panel flex flex-col justify-between gap-6 !p-7"><blockquote className="text-lg font-medium">“{text}”</blockquote><figcaption className="text-sm text-slate-500">{w} (sample)</figcaption></figure>)}</div></div></section>
  </main><FeedbackBox /><Footer />{sos && <AmbulanceModal onClose={() => setSos(false)} />}</>
}
