import { useState, type FormEvent } from 'react'
import { uid, useCure } from '../../../context/CureContext'
import { download, toCsv } from '../../../export'
import { formData, today } from '../../../utils'
import { CLEANERS } from './staff'

// colour codes of the Bangladesh medical waste rules
const BINS: Record<string, string> = {
  Black: 'General, non-hazardous',
  Yellow: 'Infectious and pathological',
  Red: 'Sharps',
  Blue: 'Liquid',
  Silver: 'Radioactive',
  Green: 'Recyclable'
}
const HAZARD = ['Yellow', 'Red', 'Blue', 'Silver']
export default function Waste() {
  const { db, update } = useCure()
  const [date, setDate] = useState(today())
  const rows = db.waste.filter(w => w.date === date)
  const sum = (list: typeof rows) => Math.round(list.reduce((s, w) => s + w.kg, 0) * 10) / 10
  const log = (e: FormEvent<HTMLFormElement>) => {
    const f = formData(e),
      form = e.currentTarget
    update(
      d => ({
        waste: [
          {
            id: 'WS-' + uid().slice(-5).toUpperCase(),
            date: today(),
            ward: f.ward,
            category: f.category,
            kg: +f.kg,
            handler: f.handler,
            at: new Date().toISOString()
          },
          ...d.waste
        ]
      }),
      `${f.kg} kg ${f.category} waste logged`
    )
    setDate(today())
    form.reset()
  }
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold">Bio-medical waste log</h1>
      <form onSubmit={log} className="panel grid gap-2 sm:grid-cols-5">
        <select name="category" aria-label="Bin colour" className="field">
          {Object.entries(BINS).map(([k, v]) => (
            <option key={k} value={k}>
              {k}: {v}
            </option>
          ))}
        </select>
        <select name="ward" aria-label="Ward" className="field">
          {['General Ward', 'Cabin', 'ICU', 'Emergency', 'Operation theatre', 'Laboratory', 'Pharmacy'].map(
            w => (
              <option key={w}>{w}</option>
            )
          )}
        </select>
        <input
          required
          name="kg"
          type="number"
          min={0.1}
          step={0.1}
          aria-label="Weight in kg"
          placeholder="Weight (kg)"
          className="field"
        />
        <select name="handler" aria-label="Disposed by" className="field">
          {CLEANERS.map(c => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <button className="btn">Log disposal</button>
      </form>
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="date"
          aria-label="Log date"
          className="field !w-48"
          value={date}
          onChange={e => e.target.value && setDate(e.target.value)}
        />
        <button
          className="rounded-full border px-4 py-2 text-sm font-bold"
          onClick={() => download(`curebd-waste-log.csv`, toCsv(db.waste), 'text/csv;charset=utf-8')}
        >
          Export full log (CSV)
        </button>
      </div>
      <p className="panel flex flex-wrap gap-x-8 gap-y-1">
        <span>
          Hazardous: <b>{sum(rows.filter(w => HAZARD.includes(w.category)))} kg</b>
        </span>
        <span>
          General and recyclable: <b>{sum(rows.filter(w => !HAZARD.includes(w.category)))} kg</b>
        </span>
      </p>
      <ul className="panel divide-y">
        {!rows.length && <li className="text-sm">Nothing logged on this date.</li>}
        {rows.map(w => (
          <li key={w.id} className="flex flex-wrap justify-between gap-2 py-2 text-sm">
            <span>
              <b>{w.category}</b> ({BINS[w.category]}), {w.ward}
            </span>
            <span>
              {w.kg} kg, {w.handler}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
