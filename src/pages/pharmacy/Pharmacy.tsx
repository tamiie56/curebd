import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useCure } from '../../context/CureContext'
import { tk } from '../../components/ui'
export default function Pharmacy() {
  const { db, addToCart } = useCure()
  const [q, setQ] = useState(useSearchParams()[0].get('q') ?? '')
  const list = db.medicines.filter(m => `${m.name} ${m.generic} ${m.brand} ${m.category}`.toLowerCase().includes(q.toLowerCase()))
  return <main className="mx-auto max-w-6xl px-4 py-8 pb-24">
    <h1 className="text-3xl font-extrabold">Online pharmacy</h1>
    <input className="field my-5" aria-label="Search medicine" placeholder="Search by name, generic or company" value={q} onChange={e => setQ(e.target.value)} />
    {!list.length && <p>No medicine found. Try the generic name.</p>}
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{list.map(m => <article key={m.id} className="panel">
      <h2 className="font-bold">{m.name}</h2><p className="text-sm text-slate-500">{m.generic}, {m.brand}</p>
      <p className="mt-2 text-sm">{m.prescriptionRequired ? <span className="text-amber-700">Prescription required</span> : m.category}</p>
      <div className="mt-4 flex items-center justify-between"><b>{tk(m.price)}</b><button className="btn" onClick={() => addToCart(m.id)}>Add to cart</button></div>
    </article>)}</div></main>
}
