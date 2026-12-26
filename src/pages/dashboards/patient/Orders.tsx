import Empty from '../../../components/Empty'
import { useCure } from '../../../context/CureContext'
import { otp } from '../ops/shared'
import { tk } from '../../../components/ui'
const steps = [
  ['PENDING', 'Pending'],
  ['CONFIRMED', 'Confirmed'],
  ['PACKING', 'Packed'],
  ['OUT_FOR_DELIVERY', 'Out for Delivery'],
  ['DELIVERED', 'Delivered']
]
export default function Orders() {
  const { db, user } = useCure()
  const mine = db.orders.filter(o => o.patientId === user?.id)
  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-extrabold">My medicine orders</h1>
      {!mine.length && <Empty text="No orders yet." action="Shop medicines" to="/pharmacy" />}
      {mine.map(o => {
        const at = steps.findIndex(s => s[0] === o.status)
        return (
          <article key={o.id} className="panel space-y-2">
            <p className="font-bold">
              {o.id}, {o.date}
            </p>
            <p className="text-sm">
              {o.items
                .map(
                  i => `${db.medicines.find(m => m.id === i.medicineId)?.name ?? 'Removed item'} × ${i.qty}`
                )
                .join(', ') ||
                o.note ||
                'Prescription order'}
              . {o.total ? tk(o.total) : 'Price to be confirmed'}
            </p>
            {o.status === 'CANCELLED' ? (
              <p className="font-bold text-red-600">Cancelled</p>
            ) : (
              <ol className="grid grid-cols-5 gap-1 text-center text-xs">
                {steps.map(([k, label], i) => (
                  <li
                    key={k}
                    aria-current={i === at ? 'step' : undefined}
                    className={i <= at ? 'font-bold' : 'text-slate-500'}
                  >
                    <div className={`mb-1 h-2 rounded-full ${i <= at ? 'bg-accent' : 'bg-slate-200'}`} />
                    {label}
                  </li>
                ))}
              </ol>
            )}
            {(o.status === 'PACKING' || o.status === 'OUT_FOR_DELIVERY') && (
              <p className="text-sm">
                Delivery OTP: <b>{otp(o.id)}</b>
              </p>
            )}
          </article>
        )
      })}
    </div>
  )
}
