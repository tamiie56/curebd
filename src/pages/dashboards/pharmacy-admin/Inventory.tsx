import BarcodeButton from '../../../components/Barcodes'
import { useState, type FormEvent } from 'react'
import { useCure } from '../../../context/CureContext'
import { tk } from '../../../components/ui'
import { expiry, isLow } from './stock'
import ExportButtons from '../../../components/ExportButtons'
import type { Medicine } from '../../../types'
const fields = [
  ['name', 'Brand name', 'text'],
  ['generic', 'Generic name', 'text'],
  ['brand', 'Company', 'text'],
  ['pack', 'Pack size', 'text'],
  ['batch', 'Batch no', 'text'],
  ['expiry', 'Expiry date', 'date'],
  ['cost', 'Purchase price (৳)', 'number'],
  ['price', 'Selling price (৳)', 'number'],
  ['stock', 'Stock qty', 'number']
] as const
export default function Inventory() {
  const { db, update } = useCure()
  const [edit, setEdit] = useState<Medicine | null>(null)
  const [q, setQ] = useState('')
  const save = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>
    const m: Medicine = {
      id: edit?.id ?? 'm' + Date.now(),
      name: f.name,
      generic: f.generic,
      brand: f.brand,
      pack: f.pack,
      batch: f.batch,
      expiry: f.expiry,
      category: f.category,
      cost: +f.cost,
      price: +f.price,
      stock: Math.floor(+f.stock),
      prescriptionRequired: f.rx === 'on'
    }
    update(
      d => ({ medicines: edit ? d.medicines.map(x => (x.id === m.id ? m : x)) : [m, ...d.medicines] }),
      `Saved ${m.name}`
    )
    setEdit(null)
    e.currentTarget.reset()
  }
  const remove = (m: Medicine) => {
    if (confirm(`Delete ${m.name}?`)) {
      update(
        d => ({
          medicines: d.medicines.filter(x => x.id !== m.id),
          cart: d.cart.filter(c => c.medicineId !== m.id)
        }),
        `Deleted ${m.name}`
      )
      setEdit(null)
    }
  }
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold">Inventory</h1>
      <ExportButtons set="inventory" />
      <form key={edit?.id ?? 'new'} onSubmit={save} className="panel grid gap-2 sm:grid-cols-3">
        {fields.map(([k, label, type]) => (
          <label key={k} className="text-xs font-medium">
            {label}
            <input
              required
              name={k}
              type={type}
              min={type === 'number' ? 0 : undefined}
              step={k === 'stock' ? 1 : 'any'}
              defaultValue={edit?.[k]}
              className="field"
            />
          </label>
        ))}
        <label className="text-xs font-medium">
          Category
          <select name="category" defaultValue={edit?.category ?? 'OTC'} className="field">
            {[
              'Prescription',
              'OTC',
              'Baby Care',
              'Personal Care',
              'Devices',
              'Vitamins',
              'Herbal',
              'Optical'
            ].map(c => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="rx" defaultChecked={edit?.prescriptionRequired} />
          Rx required
        </label>
        <div className="flex gap-3">
          <button className="btn">{edit ? 'Save changes' : 'Add medicine'}</button>
          {edit && (
            <button type="button" onClick={() => setEdit(null)}>
              Cancel
            </button>
          )}
        </div>
      </form>
      <input
        className="field"
        aria-label="Search inventory"
        placeholder="Search inventory"
        value={q}
        onChange={e => setQ(e.target.value)}
      />
      <ul className="panel divide-y">
        {db.medicines
          .filter(m => `${m.name} ${m.generic}`.toLowerCase().includes(q.toLowerCase()))
          .map(m => (
            <li key={m.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
              <span>
                <b>{m.name}</b> {m.brand}, {m.batch}, exp {m.expiry}
                <br />
                Buy {tk(m.cost)}, sell {tk(m.price)}, stock {m.stock}
                <br />
                <BarcodeButton code={m.batch} title={`${m.name}, exp ${m.expiry}`} />
              </span>
              <span className="flex items-center gap-3">
                {isLow(m) && <b className="rounded-full bg-amber-100 px-2 text-amber-800">Low stock</b>}
                {expiry(m) && <b className="rounded-full bg-red-100 px-2 text-red-700">{expiry(m)}</b>}
                <button
                  onClick={() => {
                    setEdit(m)
                    window.scrollTo(0, 0)
                  }}
                >
                  Edit
                </button>
                <button className="text-red-600" onClick={() => remove(m)}>
                  Delete
                </button>
              </span>
            </li>
          ))}
      </ul>
    </div>
  )
}
