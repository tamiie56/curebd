import { useLang } from '../../lang'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { HeartPulse, Brain, Baby, Bone, Flower2, Smile, FlaskConical, Siren, Search } from 'lucide-react'
import { useCure } from '../../context/CureContext'
import { nextSlot } from '../../utils'
import { tk } from '../../components/ui'
import AmbulanceModal from '../../components/AmbulanceModal'
import FeedbackBox from '../../components/FeedbackBox'
import Footer from '../../components/Footer'

const departments = [['Cardiology', HeartPulse, 'Heart and blood pressure'], ['Neurology', Brain, 'Brain and nerves'], ['Pediatrics', Baby, 'Child health'], ['Orthopedics', Bone, 'Bones and joints'],
  ['Gynecology', Flower2, 'Women’s health'], ['Dental', Smile, 'Teeth and gums'], ['Pathology Lab', FlaskConical, 'Blood and urine tests'], ['Emergency ICU', Siren, 'Open 24 hours']] as const
const packages = [['Basic health check', 'CBC, blood sugar, urine', 1200], ['Heart care', 'Lipid profile, ECG, troponin', 3200], ['Diabetes care', 'HbA1c, fasting sugar, creatinine', 1800]] as const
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
  const h2 = 'text-3xl font-semibold md:text-4xl'
  const wrap = 'mx-auto w-full max-w-6xl px-4'
  const week = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  const tasks = [['Find a doctor', 'Specialists, chamber days and fees', '/#doctors', Search], ['Book appointment', 'Choose a time and get your token', '/book-appointment', HeartPulse], ['Lab tests', 'Request tests and health packages', '/lab-tests', FlaskConical], ['Pharmacy', 'Order medicine to your door', '/pharmacy', Flower2]] as const
  return <><main>
    <section className="hero relative flex items-center text-white">
      <video className="absolute inset-0 h-full w-full object-cover" autoPlay muted loop playsInline aria-hidden poster="https://assets.mixkit.co/videos/5630/5630-thumb-720-0.jpg" src="https://assets.mixkit.co/videos/5630/5630-720.mp4" />
      <div className="absolute inset-0 bg-[#0a2540]/75" />
      <div className={`${wrap} rise relative z-10 pb-32 pt-16`}>
        <h1 className="max-w-3xl text-4xl font-semibold leading-tight md:text-6xl">{t('Care that reaches you, from chamber to doorstep')}</h1>
        <div className="relative mt-8 max-w-2xl text-ink"><Search size={18} className="absolute left-4 top-[1.1rem] text-slate-400" />
          <input className="field !py-4 !pl-11 shadow-xl" aria-label="Search" placeholder={t('Search doctor, specialty or medicine')} value={q} onChange={e => setQ(e.target.value)} />
          {q.trim() && <ul className="panel absolute inset-x-0 z-30 mt-2 !p-2 shadow-xl">{results.map(([n, s, to]) => <li key={to}><Link to={to} className="flex justify-between p-2 hover:bg-ice"><b>{n}</b><span className="text-slate-500">{s}</span></Link></li>)}
            {!results.length && <li className="p-2">Nothing matched. Try a specialty or generic name.</li>}</ul>}</div>
        <div className="mt-6 flex flex-wrap gap-3"><Link to="/book-appointment" className="btn !px-6 !py-3">{t('Book a Doctor')}</Link><button onClick={() => setSos(true)} className="btn !bg-red-700 !px-6 !py-3">Emergency Ambulance</button></div>
      </div>
    </section>

    <div className={`${wrap} relative z-20 -mt-16`}><nav aria-label="Quick access" className="grid overflow-hidden rounded-xl bg-white text-ink shadow-xl sm:grid-cols-2 lg:grid-cols-4">{tasks.map(([n, text, to, Icon]) =>
      <Link key={n} to={to} className="lift flex items-start gap-4 border-b border-r border-slate-200 p-6"><Icon size={28} className="shrink-0 text-primary" /><span><b className="block text-lg">{n}</b><span className="text-sm text-slate-600">{text}</span></span></Link>)}</nav></div>

    <section id="departments" className="py-20"><div className={`${wrap} reveal`}><h2 className={`${h2} mb-8`}>{t('Departments and services')}</h2><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{departments.map(([n, Icon, text]) =>
      <button key={n} onClick={() => openDept(n)} className="panel lift !p-6 text-left"><Icon size={32} strokeWidth={1.5} className="mb-6 text-primary" /><b className="block text-lg">{n}</b><span className="text-slate-600">{text}</span></button>)}</div></div></section>

    <section id="doctors" className="bg-white py-20"><div className={`${wrap} reveal`}>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4"><h2 className={h2}>{t('Featured doctors')}</h2>
        <label className="text-sm font-semibold">Specialty<select className="field min-w-[15rem]" value={spec} onChange={e => setSpec(e.target.value)}>{['All', ...new Set(db.doctors.map(d => d.specialty))].map(s => <option key={s}>{s}</option>)}</select></label></div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{db.doctors.filter(d => spec === 'All' || d.specialty === spec).map(d => <article key={d.id} className="panel lift flex flex-col !p-0">
        {d.photo ? <img src={d.photo} alt={d.name} className="h-52 w-full object-cover object-top" /> : <span aria-hidden className="grid h-32 place-items-center border-b border-slate-200"><span className="grid h-20 w-20 place-items-center rounded-full bg-[#0a2540] text-2xl font-semibold text-white">{d.name.replace('Dr. ', '').split(' ').map(w => w[0]).join('')}</span></span>}
        <div className="flex flex-1 flex-col p-5"><h3 className="text-lg font-bold">{d.name}</h3><p className="font-semibold text-primary">{d.specialty}</p><p className="text-sm text-slate-600">{d.degree}</p>
          <p className="mt-3 text-sm text-slate-600">{d.chamber}<br />{d.days.map(x => week[x]).join(', ')}</p><p className="mt-2 text-sm">Next: <b>{nextSlot(d, db.appointments)}</b></p>
          <div className="mt-auto flex items-center justify-between gap-2 border-t border-slate-200 pt-4"><b>{tk(d.fee)}</b><Link to={`/book-appointment?doctor=${d.id}`} className="btn">{t('Book Now')}</Link></div></div></article>)}</div></div></section>

    <section id="lab" className="py-20"><div className={`${wrap} reveal`}><h2 className={`${h2} mb-8`}>{t('Lab test packages')}</h2><div className="grid gap-5 md:grid-cols-3">{packages.map(([n, text, p]) => <div key={n} className="panel lift flex flex-col !p-7">
      <h3 className="text-xl font-bold">{n}</h3><p className="mt-1 text-slate-600">{text}</p><p className="my-6 text-3xl font-semibold">{tk(p)}</p>
      <button className="btn mt-auto !py-3" disabled={asked === n} onClick={() => { if (user?.role !== 'PATIENT') return go('/auth'); requestTest(n, p); setAsked(n) }}>{asked === n ? 'Requested' : 'Request test'}</button></div>)}</div></div></section>

    <section id="about" className="bg-white py-20"><div className={`${wrap} reveal grid items-center gap-12 lg:grid-cols-2`}><div className="photo-about rounded-xl" role="img" aria-label="Doctor at work" />
      <div><h2 className={`${h2} mb-5`}>About CureBD</h2><p className="text-lg leading-relaxed text-slate-600">CureBD brings doctor visits, lab tests, admission and medicine into one record, so patients and hospital staff see the same information.</p></div></div></section>

    <section className="bg-[#0a2540] py-12 text-white"><div className={`${wrap} flex flex-wrap items-center justify-between gap-6`}><div><h2 className="text-2xl font-semibold">National emergency: 999</h2><p className="text-white/80">Dhanmondi, Dhaka</p></div>
      <button onClick={() => setSos(true)} className="btn !bg-red-700 !px-6 !py-3">Emergency Ambulance</button></div></section>
  </main><FeedbackBox /><Footer />{sos && <AmbulanceModal onClose={() => setSos(false)} />}</>
}
