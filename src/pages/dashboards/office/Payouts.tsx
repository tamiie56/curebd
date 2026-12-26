import { useState } from 'react'
import { useCure } from '../../../context/CureContext'
import { tk } from '../../../components/ui'
import { printCard, today } from '../../../utils'
export default function Payouts() {
  const { db, update } = useCure()
  const [month, setMonth] = useState(today().slice(0, 7))
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold">Commission and doctor payouts</h1>
      <div className="panel flex flex-wrap gap-4 print:hidden">
        <label className="text-sm">
          Month (consultations)
          <input type="month" className="field" value={month} onChange={e => setMonth(e.target.value)} />
        </label>
        {(
          [
            ['hospital', 'Hospital share %'],
            ['lab', 'Lab referral %']
          ] as const
        ).map(([k, label]) => (
          <label key={k} className="text-sm">
            {label}
            <input
              type="number"
              min={0}
              max={100}
              className="field"
              value={db.rates[k]}
              onChange={e =>
                update(
                  d => ({ rates: { ...d.rates, [k]: Math.min(100, Math.max(0, +e.target.value)) } }),
                  'Commission rate changed'
                )
              }
            />
          </label>
        ))}
      </div>
      {db.doctors.map(doc => {
        const visits = db.appointments.filter(
          a => a.doctorId === doc.id && a.status === 'Done' && a.date.startsWith(month)
        )
        // a finished test counts as this doctor's referral when their prescription asked for it (all time: tests carry no date)
        const refs = db.labTests.filter(
          t =>
            t.status === 'Ready' &&
            db.prescriptions.find(r => r.patientId === t.patientId && r.tests?.includes(t.test))?.doctorId ===
              doc.id
        )
        const gross = visits.length * doc.fee,
          hospital = Math.round((gross * db.rates.hospital) / 100),
          lab = Math.round((refs.reduce((s, t) => s + t.price, 0) * db.rates.lab) / 100)
        return (
          <article key={doc.id} className="panel text-sm">
            <h2 className="font-bold">
              Payout statement: {doc.name}, {month}
            </h2>
            {[
              [`Consultations (${visits.length} × ${tk(doc.fee)})`, gross],
              [`Hospital share ${db.rates.hospital}%`, -hospital],
              [`Lab referral commission (${refs.length} tests, all time)`, lab]
            ].map(([k, n]) => (
              <p key={k} className="flex justify-between border-t py-1">
                <span>{k}</span>
                <span>{tk(n as number)}</span>
              </p>
            ))}
            <p className="flex justify-between border-t py-1 font-extrabold">
              <span>Payable to doctor</span>
              <span>{tk(gross - hospital + lab)}</span>
            </p>
            <button className="font-bold text-primary print:hidden" onClick={printCard}>
              Print statement
            </button>
          </article>
        )
      })}
    </div>
  )
}
