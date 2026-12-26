import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useCure } from '../../context/CureContext'
import { tk } from '../../components/ui'
import CartItems, { useCart } from '../../components/CartItems'
import PrescriptionPicker from '../../components/PrescriptionPicker'
export default function Checkout() {
  const { db, user, placeOrder } = useCure()
  const me = db.patients.find(p => p.id === user?.id)
  const since = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10)
  const recent = db.prescriptions.filter(r => r.patientId === user?.id && r.date >= since)
  const { lines, subtotal } = useCart()
  const [f, setF] = useState({
    name: user?.name ?? '',
    phone: user?.phone ?? '',
    address: me?.address ?? '',
    area: 'Dhaka',
    payment: 'Cash on Delivery'
  })
  const [code, setCode] = useState('')
  const [applied, setApplied] = useState(false)
  const [note, setNote] = useState('')
  const [image, setImage] = useState('')
  const [id, setId] = useState('')
  const [error, setError] = useState('')
  const covered = (name: string) => recent.some(r => r.items?.some(i => i.name === name))
  const needsRx = lines.some(l => l.prescriptionRequired && !covered(l.name))
  const verified = lines.filter(l => l.prescriptionRequired && covered(l.name)).map(l => l.name)
  const discount = applied ? Math.round(subtotal * 0.1) : 0
  const delivery = f.area === 'Dhaka' ? 60 : 120
  const total = subtotal - discount + delivery
  const apply = () => {
    const ok = code.trim().toUpperCase() === 'CURE10'
    setApplied(ok)
    setNote(ok ? 'CURE10 applied.' : 'That code is not valid. Try CURE10.')
  }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (needsRx && !image) return setError('Upload a prescription for the Rx items.')
    setId(
      placeOrder(
        {
          name: f.name,
          phone: f.phone,
          address: `${f.address} (${f.area})`,
          payment: f.payment,
          total,
          prescription: needsRx ? image : undefined,
          note: verified.length ? `On CureBD prescription: ${verified.join(', ')}` : undefined
        },
        true
      )
    )
  }
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value })
  if (id)
    return (
      <main className="mx-auto max-w-md px-4 py-16 text-center">
        <h1 className="text-2xl font-extrabold">Order placed</h1>
        <p className="my-3">
          Your order number is <b>{id}</b>.
        </p>
        <Link className="btn" to={user?.role === 'PATIENT' ? '/patient' : '/pharmacy'}>
          {user?.role === 'PATIENT' ? 'View order history' : 'Back to pharmacy'}
        </Link>
      </main>
    )
  if (!lines.length)
    return (
      <main className="p-16 text-center">
        <p className="mb-4">Your cart is empty.</p>
        <Link className="btn" to="/pharmacy">
          Browse medicines
        </Link>
      </main>
    )
  return (
    <main className="mx-auto max-w-5xl px-4 py-8 pb-24">
      <h1 className="mb-5 text-3xl font-extrabold">Checkout</h1>
      <form onSubmit={submit} className="grid gap-5 md:grid-cols-2">
        <div className="panel space-y-3">
          <h2 className="font-bold">Delivery details</h2>
          {!user && (
            <p className="text-sm">
              <Link to="/auth" className="text-primary underline">
                Sign in
              </Link>{' '}
              to keep this order in your history.
            </p>
          )}
          <input required className="field" placeholder="Full name" value={f.name} onChange={set('name')} />
          <input
            required
            type="tel"
            pattern="01[3-9][0-9]{8}"
            className="field"
            placeholder="Mobile (01XXXXXXXXX)"
            value={f.phone}
            onChange={set('phone')}
          />
          <textarea
            required
            className="field"
            placeholder="House, road, area, district"
            value={f.address}
            onChange={set('address')}
          />
          <select aria-label="Delivery area" className="field" value={f.area} onChange={set('area')}>
            <option>Dhaka</option>
            <option>Outside Dhaka</option>
          </select>
          <fieldset className="grid grid-cols-2 gap-2 text-sm">
            <legend className="mb-2 font-bold">Payment method</legend>
            {['Cash on Delivery', 'bKash', 'Nagad', 'Card'].map(p => (
              <label
                key={p}
                className={`rounded-xl border p-3 ${f.payment === p ? 'border-primary bg-primary/10' : ''}`}
              >
                <input
                  type="radio"
                  name="pay"
                  value={p}
                  checked={f.payment === p}
                  onChange={set('payment')}
                  className="mr-2"
                />
                {p}
              </label>
            ))}
          </fieldset>
          {f.payment !== 'Cash on Delivery' && (
            <p className="text-sm text-slate-500">Demo only: no money is taken.</p>
          )}
          {needsRx && <PrescriptionPicker value={image} onChange={setImage} />}
        </div>
        <div className="panel h-fit space-y-3">
          <CartItems />
          <div className="flex gap-2">
            <input
              className="field"
              aria-label="Coupon code"
              placeholder="Coupon code"
              value={code}
              onChange={e => setCode(e.target.value)}
            />
            <button type="button" className="btn" onClick={apply}>
              Apply
            </button>
          </div>
          {note && (
            <p role="status" className="text-sm">
              {note}
            </p>
          )}
          {[
            ['Subtotal', tk(subtotal)],
            ['Discount', '-' + tk(discount)],
            ['Delivery', tk(delivery)],
            ['Total', tk(total)]
          ].map(([k, v]) => (
            <p key={k} className="flex justify-between last:font-extrabold">
              <span>{k}</span>
              <span>{v}</span>
            </p>
          ))}
          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}
          <button className="btn w-full !bg-accent !text-ink">Place order</button>
        </div>
      </form>
    </main>
  )
}
