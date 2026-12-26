import { useState, type FormEvent } from 'react'
import { motion } from 'framer-motion'
import { useCure } from '../context/CureContext'
import { AMBULANCE_TYPES } from './AmbulanceDispatch'
import type { AmbulanceType } from '../types'
export default function AmbulanceModal({ onClose }: { onClose: () => void }) {
  const { requestAmbulance } = useCure()
  const [sent, setSent] = useState(false)
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    requestAmbulance(
      String(f.get('name')),
      String(f.get('phone')),
      String(f.get('pickup')),
      (f.get('type') || undefined) as AmbulanceType | undefined
    )
    setSent(true)
  }
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Request ambulance"
      className="fixed inset-0 z-[60] grid place-items-center bg-ink/50 p-4"
      onClick={onClose}
      onKeyDown={e => e.key === 'Escape' && onClose()}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="panel w-full max-w-sm space-y-3"
        onClick={e => e.stopPropagation()}
      >
        <h2 className="text-xl font-extrabold">Emergency ambulance</h2>
        {sent ? (
          <p>Request saved. This is a demo, so no ambulance is sent. In a real emergency call 999.</p>
        ) : (
          <form onSubmit={submit} className="space-y-3">
            <input autoFocus required name="name" className="field" placeholder="Your name" />
            <input
              required
              name="phone"
              type="tel"
              pattern="01[3-9][0-9]{8}"
              title="11-digit mobile number"
              className="field"
              placeholder="01XXXXXXXXX"
            />
            <input required name="pickup" className="field" placeholder="Pickup address" />
            <select name="type" aria-label="Ambulance type" className="field">
              <option value="">Any ambulance</option>
              {AMBULANCE_TYPES.map(t => (
                <option key={t}>{t}</option>
              ))}
            </select>
            <button className="btn w-full !bg-red-600">Request ambulance</button>
          </form>
        )}
        <button onClick={onClose} className="w-full text-sm">
          Close
        </button>
      </motion.div>
    </div>
  )
}
