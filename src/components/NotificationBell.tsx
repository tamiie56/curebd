import { useEffect, useState } from 'react'
import { Bell } from 'lucide-react'
import { useCure } from '../context/CureContext'

export default function NotificationBell() {
  const { db, user, update } = useCure()
  const [open, setOpen] = useState(false)
  const [toast, setToast] = useState('')
  const mine = db.notices.filter(n => n.to === user?.id || n.to === user?.role)
  const unread = mine.filter(n => !n.read.includes(user!.id))
  const latest = unread[0]
  useEffect(() => {
    setToast(latest?.text ?? '')
    const t = setTimeout(() => setToast(''), 4000)
    return () => clearTimeout(t)
  }, [latest?.id])
  const readAll = () =>
    update(
      d => ({
        notices: d.notices.map(n =>
          mine.some(m => m.id === n.id) && !n.read.includes(user!.id)
            ? { ...n, read: [...n.read, user!.id] }
            : n
        )
      }),
      'Notifications read'
    )
  return (
    <div className="relative shrink-0 print:hidden">
      <button
        aria-label={`Notifications, ${unread.length} unread`}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="relative rounded-full border bg-white p-2"
      >
        <Bell size={18} />
        {unread.length > 0 && (
          <b className="absolute -right-1 -top-1 rounded-full bg-red-600 px-1.5 text-xs text-white">
            {unread.length}
          </b>
        )}
      </button>
      {open && (
        <div className="panel absolute right-0 top-11 z-40 max-h-96 w-80 overflow-y-auto shadow-xl">
          <div className="flex justify-between">
            <b>Notifications</b>
            {unread.length > 0 && (
              <button className="text-sm text-primary" onClick={readAll}>
                Mark all read
              </button>
            )}
          </div>
          {!mine.length && <p className="text-sm text-slate-500">Nothing yet.</p>}
          {mine.map(n => (
            <p
              key={n.id}
              className={`border-t py-2 text-sm ${n.read.includes(user!.id) ? 'text-slate-500' : 'font-bold'}`}
            >
              {n.text}
              <br />
              <span className="text-xs font-normal">{new Date(n.at).toLocaleString('en-GB')}</span>
            </p>
          ))}
        </div>
      )}
      {toast && !open && (
        <div
          role="status"
          className="fixed right-4 top-4 z-50 max-w-xs rounded-xl bg-ink p-3 text-sm text-white shadow-xl"
        >
          {toast}
        </div>
      )}
    </div>
  )
}
