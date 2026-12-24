import { useCure } from '../../../context/CureContext'
import { Board, tk } from '../../../components/ui'
export default function Dashboard() {
  const { db, setOrderStatus } = useCure()
  const item = (id: string) => db.medicines.find(m => m.id === id)?.name ?? id
  return <div className="space-y-8"><h1 className="text-2xl font-extrabold">Orders</h1>
    {!db.orders.length && <p className="panel">No orders yet.</p>}
    {db.orders.map(o => <article key={o.id} className="panel flex flex-wrap gap-4 text-sm">
      <div className="min-w-0 flex-1 space-y-1"><p className="font-bold">{o.id}, {o.date}</p><p>{o.name}, {o.phone}</p><p>{o.address}</p>
        <p>{o.items.map(i => `${item(i.medicineId)} × ${i.qty}`).join(', ') || o.note || 'See prescription'}</p><p>{o.total ? tk(o.total) : 'Price to be confirmed'}, {o.payment}</p></div>
      {o.prescription && <img src={o.prescription} alt={`Prescription for ${o.id}`} className="max-h-48 rounded-lg border" />}
      <select aria-label={`Status of ${o.id}`} className="field !w-48 self-start" value={o.status} onChange={e => setOrderStatus(o.id, e.target.value)}>{['Pending', 'Prescription review', 'Confirmed', 'Delivered', 'Cancelled'].map(s => <option key={s}>{s}</option>)}</select></article>)}
    <Board title="Medicine stock" stats={[['Products', db.medicines.length], ['Low stock', db.medicines.filter(m => m.stock < 20).length]]} head={['Medicine', 'Company', 'Price', 'Stock']} rows={db.medicines.map(m => [m.name, m.brand, tk(m.price), m.stock])} /></div>
}
