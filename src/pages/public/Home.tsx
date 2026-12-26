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
  const h2 = 'text-2xl font-bold md:text-3xl'
  const wrap = 'mx-auto w-full max-w-6xl px-4'
  const week = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  const quick = [['Find a doctor', '/#doctors', Search], ['Book appointment', '/book-appointment', HeartPulse], ['Lab tests', '/lab-tests', FlaskConical], ['Pharmacy', '/pharmacy', Flower2], ['Blood bank', '/blood-bank', Siren]] as const
  return <><main>
    <section className="hero relative flex flex-col text-white">
      <video className="absolute inset-0 h-full w-full object-cover" autoPlay muted loop playsInline aria-hidden poster="https://assets.mixkit.co/videos/5630/5630-thumb-720-0.jpg" src="https://assets.mixkit.co/videos/5630/5630-720.mp4" />
      <div className="absolute inset-0 bg-[#062644]/70" />
      <div className={`${wrap} relative z-10 flex flex-1 flex-col justify-center py-14`}>
        <h1 className="max-w-3xl text-4xl font-bold leading-tight md:text-5xl">{t('Care that reaches you, from chamber to doorstep')}</h1>
        <div className="relative mt-7 max-w-xl text-ink"><Search size={18} className="absolute left-4 top-3.5 text-slate-400" />
          <input className="field !py-3 !pl-11" aria-label="Search" placeholder={t('Search doctor, specialty or medicine')} value={q} onChange={e => setQ(e.target.value)} />
          {q.trim() && <ul className="panel absolute inset-x-0 z-30 mt-1 !p-2 shadow-xl">{results.map(([n, s, to]) => <li key={to}><Link to={to} className="flex justify-between p-2 hover:bg-ice"><b>{n}</b><span className="text-slate-500">{s}</span></Link></li>)}
            {!results.length && <li className="p-2">Nothing matched. Try a specialty or generic name.</li>}</ul>}</div>
        <div className="mt-5 flex flex-wrap gap-3"><Link to="/book-appointment" className="btn">{t('Book a Doctor')}</Link><button onClick={() => setSos(true)} className="btn !bg-red-700">Emergency Ambulance</button></div>
      </div>
      <nav aria-label="Quick access" className="relative bg-white text-ink"><div className={`${wrap} grid grid-cols-2 sm:grid-cols-5`}>{quick.map(([n, to, Icon]) =>
        <Link key={n} to={to} className="flex items-center gap-3 border-slate-200 py-5 font-semibold hover:text-primary sm:justify-center sm:border-l sm:last:border-r"><Icon size={22} className="shrink-0 text-primary" />{n}</Link>)}</div></nav>
    </section>

    <section id="departments" className="bg-white py-14"><div className={wrap}><h2 className={`${h2} mb-6`}>{t('Departments and services')}</h2><div className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-4">{departments.map(([n, Icon, text]) =>
      <button key={n} onClick={() => openDept(n)} className="flex items-center gap-4 border-t border-slate-200 py-5 text-left hover:text-primary">
        <Icon size={28} className="shrink-0 text-primary" /><span><b className="block">{n}</b><span className="text-sm text-slate-500">{text}</span></span></button>)}</div></div></section>

    <section id="doctors" className="py-14"><div className={wrap}>
      <h2 className={`${h2} mb-4`}>{t('Featured doctors')}</h2>
      <div className="mb-6 flex flex-wrap gap-2">{['All', ...new Set(db.doctors.map(d => d.specialty))].map(s => <button key={s} onClick={() => setSpec(s)} className={`border px-4 py-1.5 text-sm ${spec === s ? 'border-ink bg-ink text-white' : 'border-slate-200 bg-white'}`}>{s}</button>)}</div>
      <div className="grid gap-4 md:grid-cols-2">{db.doctors.filter(d => spec === 'All' || d.specialty === spec).map(d => <article key={d.id} className="panel flex gap-5">
        {d.photo ? <img src={d.photo} alt={d.name} className="h-28 w-24 shrink-0 object-cover" /> : <span aria-hidden className="grid h-28 w-24 shrink-0 place-items-center bg-primary/10 text-2xl font-bold text-primary">{d.name.replace('Dr. ', '').split(' ').map(w => w[0]).join('')}</span>}
        <div className="min-w-0 flex-1"><h3 className="text-lg font-bold">{d.name}</h3><p className="text-sm text-slate-600">{d.degree}</p><p className="text-sm font-semibold text-primary">{d.specialty}</p>
          <p className="mt-2 text-sm">{d.chamber} · {d.days.map(x => week[x]).join(', ')}</p><p className="text-sm">Next: <b>{nextSlot(d, db.appointments)}</b></p>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2"><span className="text-sm">Fee <b>{tk(d.fee)}</b></span><Link to={`/book-appointment?doctor=${d.id}`} className="btn">{t('Book Now')}</Link></div></div></article>)}</div></div></section>

    <section id="lab" className="bg-white py-14"><div className={wrap}><h2 className={`${h2} mb-6`}>{t('Lab test packages')}</h2><div className="border-t-2 border-ink">{packages.map(([n, text, p]) => <div key={n} className="grid items-center gap-3 border-b border-slate-200 py-4 sm:grid-cols-[1fr_1.5fr_6rem_9rem]">
      <b>{n}</b><span className="text-slate-600">{text}</span><b>{tk(p)}</b>
      <button className="btn" disabled={asked === n} onClick={() => { if (user?.role !== 'PATIENT') return go('/auth'); requestTest(n, p); setAsked(n) }}>{asked === n ? 'Requested' : 'Request test'}</button></div>)}</div></div></section>

    <section id="about" className="py-14"><div className={`${wrap} grid items-center gap-10 lg:grid-cols-2`}><div className="photo-about" role="img" aria-label="Doctor at work" />
      <div><h2 className={`${h2} mb-4`}>About CureBD</h2><p className="text-lg leading-relaxed text-slate-600">CureBD brings doctor visits, lab tests, admission and medicine into one record, so patients and hospital staff see the same information.</p>
        <p className="mt-6 border-l-4 border-red-700 pl-4 text-lg"><b>National emergency: 999</b><br />Dhanmondi, Dhaka</p></div></div></section>
  </main><FeedbackBox /><Footer />{sos && <AmbulanceModal onClose={() => setSos(false)} />}</>
}
