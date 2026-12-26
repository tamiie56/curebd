import { useState } from 'react'
import { useCure } from '../../../context/CureContext'
import { QuickForm } from '../../../components/office'
import { tk } from '../../../components/ui'
import { today } from '../../../utils'
import { entry } from '../ops/entry'
export default function Returns() {
  const { db, user, update } = useCure()
  const [picked, setPicked] = useState('')
  const med = db.medicines.find(m => m.id === picked)
  const subs = med
    ? db.medicines
        .filter(m => m.id !== med.id && m.generic === med.generic && m.stock > 0 && m.expiry >= today())
        .sort((a, b) => a.price - b.price)
    : []
  const lines = db.sales.flatMap(s =>
    s.lines
      .filter(l => l.qty > 0)
      .map(l => [`${s.id}|${l.name}`, `${s.id}: ${l.name} × ${l.qty}`] as [string, string])
  )
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold">Returns and substitutes</h1>
      <h2 className="font-bold">Medicine return (counter sales)</h2>
      {!lines.length ? (
        <p className="panel">No counter sales to return from.</p>
      ) : (
        <QuickForm
          action="Return and refund"
          fields={[
            ['line', 'Sold item', lines],
            ['qty', 'Quantity', 'number']
          ]}
          onSave={v => {
            const [saleId, name] = v.line.split('|'),
              line = db.sales.find(s => s.id === saleId)?.lines.find(l => l.name === name),
              qty = +v.qty
            if (!line || !Number.isInteger(qty) || qty < 1 || qty > line.qty)
              return alert('Enter a quantity up to the number sold.')
            const amount = qty * line.price
            update(
              d => ({
                sales: d.sales.map(s =>
                  s.id === saleId
                    ? {
                        ...s,
                        total: Math.max(0, s.total - amount),
                        lines: s.lines.map(l => (l.name === name ? { ...l, qty: l.qty - qty } : l))
                      }
                    : s
                ),
                medicines: d.medicines.map(m => (m.name === name ? { ...m, stock: m.stock + qty } : m)),
                returns: [
                  entry(saleId, user!.name, { name, qty: v.qty, amount: String(amount) }),
                  ...d.returns
                ]
              }),
              `Refunded ${amount} for ${name}`
            )
          }}
        />
      )}
      {db.returns.map(r => (
        <p key={r.id} className="text-sm">
          {r.at}: {r.data.name} × {r.data.qty}, refund {tk(+r.data.amount)}
        </p>
      ))}
      <h2 className="font-bold">Generic substitute finder</h2>
      <select
        aria-label="Medicine"
        className="field"
        value={picked}
        onChange={e => setPicked(e.target.value)}
      >
        <option value="">Choose a medicine</option>
        {db.medicines.map(m => (
          <option key={m.id} value={m.id}>
            {m.name}, {m.generic}
          </option>
        ))}
      </select>
      {med && (
        <div className="panel text-sm">
          {subs.length
            ? subs.map(m => (
                <p key={m.id} className="border-t py-2">
                  {m.name}, {m.brand}: {tk(m.price)}, {m.stock} in stock
                </p>
              ))
            : `No other ${med.generic} in stock.`}
        </div>
      )}
    </div>
  )
}
