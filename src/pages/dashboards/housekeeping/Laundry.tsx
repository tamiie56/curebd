import { type FormEvent } from 'react'
import { uid, useCure } from '../../../context/CureContext'
import { dateTimeOf, formData } from '../../../utils'

const ITEMS = ['Bedsheet', 'Pillow cover', 'Pillow', 'Blanket', 'Patient gown', 'OT gown', 'Towel']
export default function Laundry() {
  const { db, update } = useCure()
  const pending = (l: (typeof db.laundry)[number]) => l.sent - l.received - l.damaged
  const send = (e: FormEvent<HTMLFormElement>) => {
    const f = formData(e),
      form = e.currentTarget
    update(
      d => ({
        laundry: [
          {
            id: 'LN-' + uid().slice(-5).toUpperCase(),
            item: f.item,
            ward: f.ward,
            sent: +f.qty,
            received: 0,
            damaged: 0,
            sentAt: new Date().toISOString()
          },
          ...d.laundry
        ]
      }),
      `${f.qty} × ${f.item} sent to laundry`
    )
    form.reset()
  }
  const receive = (e: FormEvent<HTMLFormElement>, id: string) => {
    const f = formData(e),
      form = e.currentTarget,
      good = +f.good || 0,
      bad = +f.bad || 0
    update(
      d => ({
        laundry: d.laundry.map(l =>
          l.id !== id || good + bad < 1 || good + bad > pending(l)
            ? l
            : {
                ...l,
                received: l.received + good,
                damaged: l.damaged + bad,
                closedAt: good + bad === pending(l) ? new Date().toISOString() : undefined
              }
        )
      }),
      'Laundry received'
    )
    form.reset()
  }
  const open = db.laundry.filter(l => pending(l) > 0)
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold">Linen and laundry</h1>
      <dl className="panel flex flex-wrap gap-x-10 gap-y-3">
        {ITEMS.map(i => [i, open.filter(l => l.item === i).reduce((s, l) => s + pending(l), 0)] as const)
          .filter(([, n]) => n > 0)
          .map(([i, n]) => (
            <div key={i}>
              <dt className="text-sm text-slate-500">{i} at laundry</dt>
              <dd className="text-2xl font-extrabold">{n}</dd>
            </div>
          ))}
        {!open.length && <p className="text-sm">Everything sent has come back.</p>}
      </dl>
      <form onSubmit={send} className="panel grid gap-2 sm:grid-cols-4">
        <select name="item" aria-label="Item" className="field">
          {ITEMS.map(i => (
            <option key={i}>{i}</option>
          ))}
        </select>
        <input
          required
          name="qty"
          type="number"
          min={1}
          aria-label="Quantity"
          placeholder="Quantity"
          className="field"
        />
        <select name="ward" aria-label="From" className="field">
          {['General Ward', 'Cabin', 'ICU', 'Emergency', 'Operation theatre'].map(w => (
            <option key={w}>{w}</option>
          ))}
        </select>
        <button className="btn">Send to laundry</button>
      </form>
      <ul className="panel divide-y">
        {db.laundry.map(l => (
          <li key={l.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
            <span>
              <b>
                {l.sent} × {l.item}
              </b>
              , {l.ward}
              <span className="block text-slate-500">
                Sent {dateTimeOf(l.sentAt)}. Back {l.received}
                {l.damaged > 0 && `, damaged or lost ${l.damaged}`}
              </span>
            </span>
            {pending(l) > 0 ? (
              <form onSubmit={e => receive(e, l.id)} className="flex flex-wrap items-center gap-2">
                <b>{pending(l)} pending</b>
                <input
                  name="good"
                  type="number"
                  min={0}
                  max={pending(l)}
                  aria-label={`Clean ${l.item} received`}
                  placeholder="Clean"
                  className="field !w-24"
                />
                <input
                  name="bad"
                  type="number"
                  min={0}
                  max={pending(l)}
                  aria-label={`Damaged or lost ${l.item}`}
                  placeholder="Damaged"
                  className="field !w-28"
                />
                <button className="btn">Receive</button>
              </form>
            ) : (
              <b className="text-green-800">Complete</b>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
