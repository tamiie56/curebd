import { useState } from 'react'
import { useCure } from '../../../context/CureContext'
import { tk } from '../../../components/ui'
export default function Billing() {
  const { db, update } = useCure()
  const [open, setOpen] = useState('')
  const name = (id: string) => db.patients.find(p => p.id === id)?.name ?? 'Guest'
  const all = [...db.invoices.map(i => ({ ...i, who: name(i.patientId), hospital: true })),
    ...db.orders.filter(o => o.total && o.status !== 'CANCELLED').map(o => ({ id: o.id, who: o.name, title: 'Pharmacy order', amount: o.total, paid: o.status === 'DELIVERED', date: o.date, hospital: false })),
    ...db.sales.map(s => ({ id: s.id, who: 'Walk-in customer', title: 'Pharmacy counter sale', amount: s.total, paid: true, date: new Date(s.date).toLocaleDateString('en-GB'), hospital: false }))]
  const r = all.find(i => i.id === open)
  if (r) return <div className="max-w-xl"><div id="slip" className="panel space-y-3"><h1 className="text-2xl font-extrabold">CureBD receipt</h1><p>{r.id}, {r.date ?? '-'}</p><p>Billed to <b>{r.who}</b></p>
    <p className="flex justify-between border-y py-4"><span>{r.title}</span><b>{tk(r.amount)}</b></p><p>{r.paid ? 'Paid' : 'Payment due'}</p></div>
    <div className="mt-3 flex gap-3"><button className="btn" onClick={() => window.print()}>Print receipt</button><button onClick={() => setOpen('')}>Back</button></div></div>
  return <div className="space-y-4"><h1 className="text-2xl font-extrabold">Invoices</h1><ul className="panel divide-y">{all.map(i => <li key={i.id} className="flex flex-wrap justify-between gap-3 py-3">
    <span><b>{i.id}</b> {i.who}, {i.title}</span><span className="flex gap-3"><b>{tk(i.amount)}</b>
      {i.paid ? <span>Paid</span> : i.hospital ? <button className="text-primary" onClick={() => update(d => ({ invoices: d.invoices.map(x => x.id === i.id ? { ...x, paid: true } : x) }), `${i.id} paid`)}>Mark paid</button> : <span>Due</span>}
      <button onClick={() => setOpen(i.id)}>Receipt</button></span></li>)}</ul></div>
}
