import { Minus, Plus, Trash2 } from 'lucide-react'
import { useCure } from '../context/CureContext'
import { tk } from './ui'
export function useCart() {
  const { db } = useCure()
  const lines = db.cart.flatMap(c => {
    const m = db.medicines.find(x => x.id === c.medicineId)
    return m ? [{ ...m, qty: c.qty }] : []
  })
  return {
    lines,
    subtotal: lines.reduce((s, l) => s + l.price * l.qty, 0),
    count: lines.reduce((s, l) => s + l.qty, 0)
  }
}
export default function CartItems() {
  const { setQty } = useCure()
  const { lines } = useCart()
  if (!lines.length)
    return <p className="py-6 text-slate-500">Your cart is empty. Add a medicine to start.</p>
  return (
    <ul className="divide-y">
      {lines.map(l => (
        <li key={l.id} className="flex items-center gap-3 py-3">
          <div className="min-w-0 flex-1">
            <p className="font-bold">{l.name}</p>
            <p className="text-sm text-slate-500">
              {l.pack}, {tk(l.price)}
            </p>
          </div>
          <button type="button" aria-label={`Decrease ${l.name}`} onClick={() => setQty(l.id, l.qty - 1)}>
            <Minus size={16} />
          </button>
          <b>{l.qty}</b>
          <button
            type="button"
            aria-label={`Increase ${l.name}`}
            disabled={l.qty >= l.stock}
            className="disabled:opacity-30"
            onClick={() => setQty(l.id, l.qty + 1)}
          >
            <Plus size={16} />
          </button>
          <button
            type="button"
            aria-label={`Remove ${l.name}`}
            className="text-red-600"
            onClick={() => setQty(l.id, 0)}
          >
            <Trash2 size={16} />
          </button>
        </li>
      ))}
    </ul>
  )
}
