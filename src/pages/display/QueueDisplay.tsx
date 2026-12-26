import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { load } from '../../context/CureContext'
import { roomOf, today } from '../../utils'

/** Waiting-room TV. Reads saved data directly so it follows changes made in other tabs. Shows tokens, never names. */
export default function QueueDisplay() {
  const [db, setDb] = useState(load)
  const [now, setNow] = useState(new Date())
  useEffect(() => {
    const refresh = () => {
      setDb(load())
      setNow(new Date())
    }
    const timer = setInterval(refresh, 3000)
    window.addEventListener('storage', refresh)
    return () => {
      clearInterval(timer)
      window.removeEventListener('storage', refresh)
    }
  }, [])
  const rooms = db.doctors
    .map(doc => {
      const mine = db.appointments.filter(a => a.doctorId === doc.id && a.date === today())
      const live = mine.filter(a => a.status === 'Checked-in' || a.status === 'In Consultation')
      const current =
        live.find(a => a.id === db.calls[doc.id]) ?? live.find(a => a.status === 'In Consultation')
      const next = live
        .filter(a => a !== current && a.status === 'Checked-in')
        .sort((a, b) => (a.token ?? 0) - (b.token ?? 0))
      return { doc, current, next, show: doc.days.includes(now.getDay()) || live.length > 0 }
    })
    .filter(r => r.show)
    .sort((a, b) => Number(!!b.current) - Number(!!a.current) || roomOf(a.doc).localeCompare(roomOf(b.doc)))
  return (
    <main className="flex min-h-screen flex-col gap-6 bg-slate-950 p-6 text-white">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-extrabold">
          CureBD <span className="text-primary">Now calling</span>
        </h1>
        <div className="flex items-center gap-4">
          <time className="text-3xl font-bold tabular-nums">
            {now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
          </time>
          <button
            className="rounded-full border border-slate-600 px-3 py-1 text-sm"
            onClick={() =>
              document.fullscreenElement
                ? document.exitFullscreen()
                : document.documentElement.requestFullscreen?.()
            }
          >
            Full screen
          </button>
          <Link to="/receptionist" className="text-sm text-slate-400">
            Exit
          </Link>
        </div>
      </header>
      {!rooms.length && <p className="text-2xl text-slate-400">No doctor is sitting today.</p>}
      <div className="grid flex-1 auto-rows-fr gap-4 md:grid-cols-2 xl:grid-cols-3">
        {rooms.map(({ doc, current, next }) => (
          <section
            key={doc.id}
            aria-label={doc.name}
            className={`flex flex-col items-center justify-between gap-3 rounded-3xl border-2 p-5 text-center ${current ? 'border-primary bg-slate-900' : 'border-slate-800'}`}
          >
            <div>
              <p className="text-2xl font-extrabold text-accent">
                {roomOf(doc) ? `Room ${roomOf(doc)}` : 'Room not set'}
              </p>
              <p className="text-lg font-bold">{doc.name}</p>
              <p className="text-slate-400">{doc.specialty}</p>
            </div>
            <AnimatePresence mode="wait">
              <motion.p
                key={current?.id ?? 'none'}
                aria-live="polite"
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ opacity: 0 }}
                className={current ? 'text-8xl font-extrabold tabular-nums' : 'py-6 text-2xl text-slate-500'}
              >
                {current ? current.token : 'Please wait'}
              </motion.p>
            </AnimatePresence>
            <p className="text-slate-300">
              {next.length ? (
                <>
                  Next:{' '}
                  <b className="text-xl">
                    {next
                      .slice(0, 4)
                      .map(a => a.token)
                      .join(', ')}
                  </b>
                  {next.length > 4 && ` and ${next.length - 4} more`}
                </>
              ) : (
                'No one else waiting'
              )}
            </p>
          </section>
        ))}
      </div>
    </main>
  )
}
