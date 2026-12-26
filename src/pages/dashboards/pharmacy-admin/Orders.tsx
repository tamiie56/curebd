import Empty from '../../../components/Empty'
import { useState } from 'react'
import { useCure } from '../../../context/CureContext'
import { tk } from '../../../components/ui'
import type { Order } from '../../../types'
const flow = ['PENDING', 'CONFIRMED', 'PACKING', 'OUT_FOR_DELIVERY', 'DELIVERED']
export default function Orders() {
  const { db, update } = useCure()
  const [image, setImage] = useState('')
  const move = (o: Order, status: string) =>
    update(
      d => ({
        orders: d.orders.map(x => (x.id === o.id ? { ...x, status } : x)),
        medicines:
          status !== 'CANCELLED'
            ? d.medicines
            : d.medicines.map(m => ({
                ...m,
                stock: m.stock + (o.items.find(i => i.medicineId === m.id)?.qty ?? 0)
              }))
      }),
      `${o.id} ${status}`
    )
  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-extrabold">Online orders</h1>
      {!db.orders.length && <Empty text="No online orders yet." action="Open POS" to="/pharmacy-admin/pos" />}
      {db.orders.map(o => {
        const next = flow[flow.indexOf(o.status) + 1]
        const open = o.status !== 'DELIVERED' && o.status !== 'CANCELLED'
        return (
          <article key={o.id} className="panel space-y-1 text-sm">
            <p className="font-bold">
              {o.id}, {o.date}, {o.status}
            </p>
            <p>
              {o.name}, {o.phone}, {o.address}
            </p>
            <p>
              {o.items
                .map(
                  i => `${db.medicines.find(m => m.id === i.medicineId)?.name ?? 'Removed item'} × ${i.qty}`
                )
                .join(', ') ||
                o.note ||
                'See prescription'}
            </p>
            <p>
              {o.total ? tk(o.total) : 'Price not set'}, {o.payment}
            </p>
            {o.note && o.items.length > 0 && <p>{o.note}</p>}
            {o.prescription && (
              <button onClick={() => setImage(o.prescription!)} aria-label={`View prescription for ${o.id}`}>
                <img src={o.prescription} alt="" className="h-20 rounded-lg border" />
              </button>
            )}
            {!o.total && open && (
              <form
                className="flex gap-2"
                onSubmit={e => {
                  e.preventDefault()
                  const total = Number(new FormData(e.currentTarget).get('total'))
                  update(
                    d => ({ orders: d.orders.map(x => (x.id === o.id ? { ...x, total } : x)) }),
                    `${o.id} priced`
                  )
                }}
              >
                <input
                  required
                  name="total"
                  type="number"
                  min={1}
                  aria-label="Order total"
                  placeholder="Order total (৳)"
                  className="field !w-48"
                />
                <button className="btn">Set price</button>
              </form>
            )}
            {open && (
              <div className="flex gap-3 pt-2">
                <button className="btn disabled:opacity-40" disabled={!o.total} onClick={() => move(o, next)}>
                  Move to {next}
                </button>
                <button
                  className="text-red-600"
                  onClick={() => confirm(`Cancel ${o.id}?`) && move(o, 'CANCELLED')}
                >
                  Cancel order
                </button>
              </div>
            )}
          </article>
        )
      })}
      {image && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Prescription"
          className="fixed inset-0 z-[60] flex flex-col items-center justify-center gap-3 bg-ink/90 p-4"
          onClick={() => setImage('')}
        >
          <img src={image} alt="Uploaded prescription" className="max-h-[85vh] max-w-full" />
          <button autoFocus className="btn" onKeyDown={e => e.key === 'Escape' && setImage('')}>
            Close
          </button>
        </div>
      )}
    </div>
  )
}
