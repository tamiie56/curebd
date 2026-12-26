import { useState, type FormEvent } from 'react'
import { useCure } from '../context/CureContext'
import PrescriptionPicker from './PrescriptionPicker'
export default function PrescriptionModal({ onClose }: { onClose: () => void }) {
  const { user, placeOrder } = useCure()
  const [f, setF] = useState({ phone: user?.phone ?? '', address: '' })
  const [image, setImage] = useState('')
  const [id, setId] = useState('')
  const [error, setError] = useState('')
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!image) return setError('Add your prescription image first.')
    setId(
      placeOrder(
        { ...f, name: user?.name ?? 'Guest', payment: 'Cash on Delivery', total: 0, prescription: image },
        false
      )
    )
  }
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Upload prescription"
      className="fixed inset-0 z-[60] grid place-items-center overflow-y-auto bg-ink/50 p-4"
    >
      <div className="panel max-h-full w-full max-w-md space-y-3 overflow-y-auto">
        <h2 className="text-xl font-extrabold">Order with a prescription</h2>
        {id ? (
          <p>
            Sent to the pharmacist. Your order number is <b>{id}</b>.
          </p>
        ) : (
          <form onSubmit={submit} className="space-y-3">
            <PrescriptionPicker value={image} onChange={setImage} />
            <input
              required
              type="tel"
              pattern="01[3-9][0-9]{8}"
              className="field"
              placeholder="Mobile (01XXXXXXXXX)"
              value={f.phone}
              onChange={e => setF({ ...f, phone: e.target.value })}
            />
            <textarea
              required
              className="field"
              placeholder="Delivery address"
              value={f.address}
              onChange={e => setF({ ...f, address: e.target.value })}
            />
            {error && (
              <p role="alert" className="text-sm text-red-600">
                {error}
              </p>
            )}
            <button className="btn w-full">Submit order</button>
          </form>
        )}
        <button onClick={onClose} className="w-full text-sm">
          Close
        </button>
      </div>
    </div>
  )
}
