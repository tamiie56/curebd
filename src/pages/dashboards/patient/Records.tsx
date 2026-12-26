import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCure } from '../../../context/CureContext'
import LabReport from '../../../components/LabReport'
import { otp } from '../ops/shared'
import RxSheet from '../../../components/RxSheet'
import SurgeryHistory from '../../../components/SurgeryHistory'
import { printCard, today } from '../../../utils'
import type { Prescription } from '../../../types'
export default function Records() {
  const { db, user, update } = useCure()
  const go = useNavigate()
  const [note, setNote] = useState('')
  const orderAll = (rx: Prescription) => {
    const wanted = rx.items ?? rx.medicines.split(',').map(n => ({ name: n.trim(), dose: '', days: 0 }))
    const add: { medicineId: string; qty: number }[] = [],
      missed: string[] = []
    wanted.forEach(i => {
      const m = db.medicines.find(x => i.name.startsWith(x.name))
      if (!m || !m.stock || m.expiry < today()) return missed.push(i.name)
      const units = i.dose.split('+').reduce((s, n) => s + (Number(n) || 0), 0) * i.days
      const packs = m.pack.includes('tablets') && units ? Math.ceil(units / parseInt(m.pack)) : 1
      add.push({ medicineId: m.id, qty: Math.min(packs, m.stock) })
    })
    if (add.length)
      update(
        d => ({ cart: [...d.cart.filter(c => !add.some(a => a.medicineId === c.medicineId)), ...add] }),
        'Prescription added to cart'
      )
    if (missed.length)
      setNote(`Not available: ${missed.join(', ')}.${add.length ? ' The rest is in your cart.' : ''}`)
    else go('/pharmacy/checkout')
  }
  const vitals = db.vitals.filter(v => v.patientId === user?.id)
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold">Prescriptions and records</h1>
      {note && (
        <p role="status" className="panel">
          {note}{' '}
          <button className="font-bold text-primary" onClick={() => go('/pharmacy/checkout')}>
            Go to checkout
          </button>
        </p>
      )}
      {db.prescriptions
        .filter(r => r.patientId === user?.id)
        .map(r => (
          <div key={r.id} className="space-y-2">
            <RxSheet rx={r} />
            <button className="btn" onClick={() => orderAll(r)}>
              Order All Medicines
            </button>
          </div>
        ))}
      <section className="panel">
        <h2 className="font-bold">Vitals history</h2>
        {!vitals.length && <p className="text-sm">No vitals recorded.</p>}
        {vitals.map(v => (
          <p key={v.id} className="border-t py-2 text-sm">
            {v.at}: BP {v.bp}, pulse {v.pulse}, temp {v.temp}°F, SpO2 {v.spo2}%, sugar {v.sugar}
          </p>
        ))}
      </section>
      <SurgeryHistory patientId={user?.id} />
      <section className="panel">
        <h2 className="font-bold">Blood requests</h2>
        {!db.bloodRequests.some(r => r.patientId === user?.id) && (
          <p className="text-sm">No blood requests.</p>
        )}
        {db.bloodRequests
          .filter(r => r.patientId === user?.id)
          .map(r => (
            <p key={r.id} className="border-t py-2 text-sm">
              {r.id}: {r.units} × {r.group}, needed {r.needBy}, {r.status.toLowerCase()}
            </p>
          ))}
      </section>
      <h2 className="font-bold">Lab reports</h2>
      {db.labTests
        .filter(l => l.patientId === user?.id)
        .map(l =>
          l.values ? (
            <LabReport key={l.id} test={l} />
          ) : (
            <article key={l.id} className="panel">
              <p className="font-bold">CureBD lab report: {l.test}</p>
              <p className="text-sm">Patient: {user?.name}</p>
              <p className="text-sm">Result: {l.result ?? 'Pending'}</p>
              {l.images?.map((src, i) => (
                <img key={i} src={src} alt={`${l.test} scan`} className="max-h-64" />
              ))}
              {l.home && !l.stage && <p className="text-sm">Rider OTP: {otp(l.id)}</p>}
              {l.status === 'Ready' && (
                <button className="text-sm font-bold text-primary print:hidden" onClick={printCard}>
                  Print report
                </button>
              )}
            </article>
          )
        )}
    </div>
  )
}
