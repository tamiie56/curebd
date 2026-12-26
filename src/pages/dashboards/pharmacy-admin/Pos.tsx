import { useState } from 'react'
import { useCure } from '../../../context/CureContext'
import { tk } from '../../../components/ui'
import { expiry } from './stock'
import type { Sale } from '../../../types'
export default function Pos() {
  const { db, update } = useCure()
  const [q, setQ] = useState('')
  const [bill, setBill] = useState<Record<string, number>>({})
  const [cash, setCash] = useState('')
  const [checked, setChecked] = useState(false)
  const [sale, setSale] = useState<Sale | null>(null)
  const lines = db.medicines.filter(m => bill[m.id]).map(m => ({ ...m, qty: Math.min(bill[m.id], m.stock) }))
  const total = lines.reduce((s, l) => s + l.qty * l.price, 0)
  const needsRx = lines.some(l => l.prescriptionRequired)
  const set = (id: string, n: number) => setBill(b => ({ ...b, [id]: Math.max(0, n) }))
  const checkout = () => {
    const s: Sale = {
      id: 'POS-' + Date.now().toString(36).slice(-6).toUpperCase(),
      date: new Date().toISOString(),
      total,
      received: +cash,
      lines: lines.map(l => ({ name: l.name, qty: l.qty, price: l.price }))
    }
    update(
      d => ({
        sales: [s, ...d.sales],
        medicines: d.medicines.map(m => ({
          ...m,
          stock: m.stock - (lines.find(l => l.id === m.id)?.qty ?? 0)
        }))
      }),
      `Counter sale ${s.id}`
    )
    setSale(s)
    setBill({})
    setCash('')
    setChecked(false)
  }
  if (sale)
    return (
      <div>
        <div id="slip" className="panel thermal">
          <p className="text-center font-bold">CureBD Pharmacy</p>
          <p className="text-center">
            {sale.id}
            <br />
            {new Date(sale.date).toLocaleString('en-GB')}
          </p>
          <hr className="my-2 border-dashed border-ink" />
          {sale.lines.map(l => (
            <p key={l.name} className="flex justify-between gap-2">
              <span>
                {l.name} × {l.qty}
              </span>
              <span>{tk(l.qty * l.price)}</span>
            </p>
          ))}
          <hr className="my-2 border-dashed border-ink" />
          {[
            ['Total', sale.total],
            ['Cash', sale.received],
            ['Change', sale.received - sale.total]
          ].map(([k, v]) => (
            <p key={k} className="flex justify-between font-bold">
              <span>{k}</span>
              <span>{tk(+v)}</span>
            </p>
          ))}
          <p className="mt-3 text-center">Thank you</p>
        </div>
        <div className="mt-3 flex gap-3">
          <button className="btn" onClick={() => window.print()}>
            Print receipt
          </button>
          <button onClick={() => setSale(null)}>New sale</button>
        </div>
      </div>
    )
  const found = q.trim()
    ? db.medicines
        .filter(
          m =>
            m.stock > 0 &&
            expiry(m) !== 'Expired' &&
            `${m.name} ${m.generic}`.toLowerCase().includes(q.trim().toLowerCase())
        )
        .slice(0, 6)
    : []
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <section className="space-y-2">
        <h1 className="text-2xl font-extrabold">Walk-in counter</h1>
        <input
          autoFocus
          className="field"
          aria-label="Search medicine"
          placeholder="Search medicine or generic"
          value={q}
          onChange={e => setQ(e.target.value)}
        />
        {found.map(m => (
          <button
            key={m.id}
            className="panel flex w-full justify-between !p-3 text-left"
            onClick={() => {
              set(m.id, Math.min((bill[m.id] ?? 0) + 1, m.stock))
              setQ('')
            }}
          >
            <span>
              {m.name} ({m.generic})
            </span>
            <b>{tk(m.price)}</b>
          </button>
        ))}
      </section>
      <section className="panel space-y-3">
        <h2 className="font-bold">Current bill</h2>
        {!lines.length && <p className="text-sm">Search and add a medicine.</p>}
        {lines.map(l => (
          <div key={l.id} className="flex items-center gap-2 text-sm">
            <span className="flex-1">{l.name}</span>
            <input
              aria-label={`${l.name} quantity`}
              type="number"
              min={1}
              max={l.stock}
              value={l.qty}
              onChange={e => set(l.id, Math.min(Math.floor(+e.target.value), l.stock))}
              className="field !w-20"
            />
            <b>{tk(l.qty * l.price)}</b>
            <button aria-label={`Remove ${l.name}`} className="text-red-600" onClick={() => set(l.id, 0)}>
              ×
            </button>
          </div>
        ))}
        <p className="flex justify-between text-xl font-extrabold">
          <span>Total</span>
          {tk(total)}
        </p>
        <input
          type="number"
          min={0}
          className="field"
          aria-label="Cash received"
          placeholder="Cash received"
          value={cash}
          onChange={e => setCash(e.target.value)}
        />
        {needsRx && (
          <label className="flex gap-2 text-sm">
            <input type="checkbox" checked={checked} onChange={e => setChecked(e.target.checked)} />I have
            checked the prescription
          </label>
        )}
        <button
          className="btn w-full disabled:opacity-40"
          disabled={!total || +cash < total || (needsRx && !checked)}
          onClick={checkout}
        >
          Complete sale
        </button>
      </section>
    </div>
  )
}
