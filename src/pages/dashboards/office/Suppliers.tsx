import { useCure, uid } from '../../../context/CureContext'
import { QuickForm, opts } from '../../../components/office'
import { tk } from '../../../components/ui'
import { today } from '../../../utils'
import type { PurchaseOrder } from '../../../types'
export default function Suppliers() {
  const { db, update } = useCure()
  const company = (id: string) => db.suppliers.find(s => s.id === id)?.company ?? '-'
  const receive = (po: PurchaseOrder) =>
    update(
      d =>
        d.purchases.find(p => p.id === po.id)?.status !== 'ORDERED'
          ? {}
          : {
              purchases: d.purchases.map(p => (p.id === po.id ? { ...p, status: 'RECEIVED' } : p)),
              suppliers: d.suppliers.map(s =>
                s.id === po.supplierId ? { ...s, due: s.due + po.qty * po.cost } : s
              ),
              ...(po.kind === 'Medicine'
                ? {
                    medicines: d.medicines.map(m =>
                      m.id === po.item ? { ...m, stock: m.stock + po.qty } : m
                    )
                  }
                : { general: { ...d.general, [po.item]: (d.general[po.item] ?? 0) + po.qty } })
            },
      `${po.id} received`
    )
  const name = (p: PurchaseOrder) =>
    p.kind === 'Medicine' ? db.medicines.find(m => m.id === p.item)?.name : p.item
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold">Suppliers and purchase orders</h1>
      <QuickForm
        action="Add supplier"
        fields={[
          ['company', 'Company'],
          ['contact', 'Contact']
        ]}
        onSave={v =>
          update(
            d => ({
              suppliers: [...d.suppliers, { id: uid(), company: v.company, contact: v.contact, due: 0 }]
            }),
            'Supplier added'
          )
        }
      />
      <div className="panel">
        {db.suppliers.map(s => (
          <p key={s.id} className="flex flex-wrap items-center gap-3 border-t py-2 text-sm">
            <b className="mr-auto">
              {s.company}, {s.contact}
            </b>
            Due {tk(s.due)}
            {s.due > 0 && (
              <button
                className="btn"
                onClick={() =>
                  confirm(`Pay ${tk(s.due)} to ${s.company}?`) &&
                  update(
                    d => ({
                      suppliers: d.suppliers.map(x => (x.id === s.id ? { ...x, due: 0 } : x)),
                      expenses: [
                        {
                          id: uid(),
                          date: today(),
                          category: 'Supplies',
                          vendor: s.company,
                          amount: s.due,
                          status: 'PAID',
                          method: 'Bank'
                        },
                        ...d.expenses
                      ]
                    }),
                    `Paid ${s.company}`
                  )
                }
              >
                Pay due
              </button>
            )}
          </p>
        ))}
      </div>
      <h2 className="font-bold">New purchase order</h2>
      <QuickForm
        action="Create order"
        fields={[
          ['supplierId', 'Supplier', db.suppliers.map(s => [s.id, s.company])],
          [
            'item',
            'Item',
            [
              ...Object.keys(db.general).map(g => [`General:${g}`, g] as [string, string]),
              ...db.medicines.map(m => [`Medicine:${m.id}`, m.name] as [string, string])
            ]
          ],
          ['qty', 'Quantity (medicines in packs)', 'number'],
          ['cost', 'Unit cost', 'number']
        ]}
        onSave={v => {
          const [kind, item] = v.item.split(':')
          update(
            d => ({
              purchases: [
                {
                  id: 'PO-' + uid().slice(-5).toUpperCase(),
                  supplierId: v.supplierId,
                  kind: kind as PurchaseOrder['kind'],
                  item,
                  qty: +v.qty,
                  cost: +v.cost,
                  status: 'ORDERED'
                },
                ...d.purchases
              ]
            }),
            'Purchase order created'
          )
        }}
      />
      <div className="panel">
        {!db.purchases.length && <p className="text-sm">No purchase orders yet.</p>}
        {db.purchases.map(p => (
          <p key={p.id} className="flex flex-wrap items-center gap-3 border-t py-2 text-sm">
            <span className="mr-auto">
              {p.id}: {p.qty} × {name(p)}, {company(p.supplierId)}, {tk(p.qty * p.cost)}
            </span>
            {p.status === 'ORDERED' ? (
              <button className="btn" onClick={() => receive(p)}>
                Mark received
              </button>
            ) : (
              <b>Received</b>
            )}
          </p>
        ))}
      </div>
      <p className="panel text-sm">
        <b>General inventory: </b>
        {Object.entries(db.general)
          .map(([k, n]) => `${k} ${n}`)
          .join(', ')}
      </p>
    </div>
  )
}
