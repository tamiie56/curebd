import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useCure } from '../../../context/CureContext'
import { CLEANERS } from './staff'
import { timeOf, today } from '../../../utils'
import type { Bed } from '../../../types'

const minutes = (from: string, to = new Date().toISOString()) =>
  Math.max(0, Math.round((Date.parse(to) - Date.parse(from)) / 60000))
/** Bed and cabin turnaround: Dirty, then Cleaning, then ready for the next patient. */
export default function Turnover() {
  const { db, update } = useCure()
  const [, tick] = useState(0)
  useEffect(() => {
    const t = setInterval(() => tick(n => n + 1), 30000)
    return () => clearInterval(t)
  }, [])
  const dirty = db.beds
    .filter(b => b.status === 'Dirty')
    .sort((a, b) => (a.dirtyAt ?? '').localeCompare(b.dirtyAt ?? ''))
  const cleaning = db.beds.filter(b => b.status === 'Cleaning')
  const ready = db.beds.filter(
    b =>
      b.status === 'Available' &&
      b.readyAt &&
      new Date(b.readyAt).toDateString() === new Date().toDateString()
  )
  const timed = ready.filter(b => b.dirtyAt)
  const move = (bed: Bed, change: Partial<Bed>, message: string) =>
    update(
      d => ({
        beds: d.beds.map(b => (b.id === bed.id && b.status === bed.status ? { ...b, ...change } : b))
      }),
      message
    )
  const card = (b: Bed, body: React.ReactNode, tone: string) => (
    <motion.li
      layout
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      key={b.id}
      className={`space-y-2 rounded-xl border p-3 text-sm ${tone}`}
    >
      <p className="flex justify-between gap-2">
        <b className="text-base">{b.id}</b>
        <span className="text-slate-500">{b.type}</span>
      </p>
      {body}
    </motion.li>
  )
  const column = (title: string, count: number, empty: string, children: React.ReactNode) => (
    <section className="panel space-y-2">
      <h2 className="font-bold">
        {title} ({count})
      </h2>
      {!count && <p className="text-sm text-slate-500">{empty}</p>}
      <ul className="space-y-2">
        <AnimatePresence>{children}</AnimatePresence>
      </ul>
    </section>
  )
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold">Bed turnaround board</h1>
      <p className="panel text-sm">
        {today()}: <b>{ready.length}</b> turned around today
        {timed.length > 0 && (
          <>
            , average{' '}
            <b>
              {Math.round(timed.reduce((s, b) => s + minutes(b.dirtyAt!, b.readyAt), 0) / timed.length)} min
            </b>
          </>
        )}
      </p>
      <div className="grid items-start gap-4 lg:grid-cols-3">
        {column(
          'Dirty',
          dirty.length,
          'No bed is waiting for cleaning.',
          dirty.map(b =>
            card(
              b,
              <>
                <p>{b.dirtyAt ? `Vacated ${minutes(b.dirtyAt)} min ago` : 'Waiting for cleaning'}</p>
                <select
                  aria-label={`Assign cleaner to ${b.id}`}
                  className="field"
                  value=""
                  onChange={e =>
                    move(
                      b,
                      { status: 'Cleaning', cleaner: e.target.value },
                      `${e.target.value} assigned to ${b.id}`
                    )
                  }
                >
                  <option value="">Assign cleaner</option>
                  {CLEANERS.map(c => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </>,
              'border-red-300 bg-red-50'
            )
          )
        )}
        {column(
          'Cleaning',
          cleaning.length,
          'Nothing is being cleaned.',
          cleaning.map(b =>
            card(
              b,
              <>
                <p>{b.cleaner ?? 'No cleaner recorded'}</p>
                <button
                  className="btn w-full"
                  onClick={() => move(b, { status: 'Available' }, `${b.id} is clean and ready`)}
                >
                  Mark clean and ready
                </button>
              </>,
              'border-amber-300 bg-amber-50'
            )
          )
        )}
        {column(
          'Ready today',
          ready.length,
          'No bed has been turned around today.',
          ready.map(b =>
            card(
              b,
              <p>Ready since {timeOf(b.readyAt!)}. Front desk notified.</p>,
              'border-green-300 bg-green-50'
            )
          )
        )}
      </div>
    </div>
  )
}
