import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Star } from 'lucide-react'
import { useCure } from '../../context/CureContext'
import { tk } from '../../components/ui'
export default function Home() {
  const { db } = useCure()
  const [spec, setSpec] = useState('All')
  return <main className="pb-24">
    <section className="bg-white"><div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-14 md:grid-cols-[1.5fr_1fr]">
      <div><h1 className="text-4xl font-extrabold leading-tight md:text-6xl">Doctor, medicine and reports in one place</h1>
        <p className="mt-4 max-w-lg text-slate-600">Book a chamber visit, order medicine and follow your treatment anywhere in Bangladesh.</p>
        <div className="mt-6 flex gap-3"><a href="#doctors" className="btn">Find a doctor</a><Link to="/pharmacy" className="btn !bg-accent">Order medicine</Link></div></div>
      <img src="/logo.png" alt="CureBD logo" className="mx-auto w-52 md:w-72" /></div></section>
    <section id="doctors" className="mx-auto max-w-6xl px-4 py-10">
      <h2 className="text-2xl font-extrabold">Our doctors</h2>
      <div className="my-4 flex flex-wrap gap-2">{['All', ...new Set(db.doctors.map(d => d.specialty))].map(s =>
        <button key={s} onClick={() => setSpec(s)} className={`rounded-full px-4 py-1.5 text-sm ${spec === s ? 'bg-ink text-white' : 'bg-white'}`}>{s}</button>)}</div>
      <ul className="panel divide-y">{db.doctors.filter(d => spec === 'All' || d.specialty === spec).map(d =>
        <li key={d.id} className="flex flex-wrap justify-between gap-2 py-4"><div><p className="font-bold">{d.name}</p><p className="text-sm text-slate-500">{d.specialty}, {d.chamber}</p></div>
          <div className="text-right"><p className="font-bold text-primary">{tk(d.fee)}</p><p className="flex items-center gap-1 text-sm"><Star size={14} className="fill-amber-400 text-amber-400" />{d.rating}</p></div></li>)}</ul>
    </section></main>
}
