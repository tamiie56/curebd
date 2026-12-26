import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search } from 'lucide-react'
import { useCure } from '../context/CureContext'
import { tk } from './ui'

interface Hit {
  kind: string
  label: string
  info: string
  to?: string
  state?: object
}

export default function CommandPalette({ pages }: { pages: [string, string][] }) {
  const { db, user } = useCure()
  const go = useNavigate()
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const [at, setAt] = useState(0)
  const [shown, setShown] = useState<Hit | null>(null)
  const close = () => {
    setOpen(false)
    setQ('')
    setAt(0)
    setShown(null)
  }
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen(o => !o)
      }
      if (e.key === 'Escape') close()
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])
  const role = user!.role,
    me = user!.id
  // each role only finds the records it works with
  const appts = db.appointments.filter(a =>
    role === 'PATIENT'
      ? a.patientId === me
      : role === 'DOCTOR'
        ? a.doctorId === me
        : role !== 'PHARMACIST' &&
          role !== 'HOUSEKEEPING' &&
          role !== 'ACCOUNTANT' &&
          role !== 'DELIVERY' &&
          role !== 'DIETARY' &&
          role !== 'DRIVER' &&
          role !== 'SECURITY'
  )
  const patients =
    role === 'PATIENT' ||
    role === 'PHARMACIST' ||
    role === 'HOUSEKEEPING' ||
    role === 'DELIVERY' ||
    role === 'DIETARY' ||
    role === 'DRIVER' ||
    role === 'SECURITY'
      ? []
      : role === 'DOCTOR'
        ? db.patients.filter(p => appts.some(a => a.patientId === p.id))
        : db.patients
  const invoices =
    role === 'ADMIN' || role === 'ACCOUNTANT'
      ? db.invoices
      : role === 'PATIENT'
        ? db.invoices.filter(i => i.patientId === me)
        : []
  const pname = (id: string) => db.patients.find(p => p.id === id)?.name ?? 'Guest'
  const apptPage = {
    ADMIN: undefined,
    DOCTOR: '/doctor',
    STAFF: undefined,
    PATIENT: '/patient/appointments',
    NURSE: undefined,
    PHARMACIST: undefined,
    RECEPTIONIST: '/receptionist',
    ACCOUNTANT: undefined,
    HOUSEKEEPING: undefined,
    LAB_TECH: undefined,
    RADIOLOGY: undefined,
    DELIVERY: undefined,
    DIETARY: undefined,
    DRIVER: undefined,
    SECURITY: undefined
  }[role]
  const hits: Hit[] = [
    ...pages.map(([label, to]) => ({ kind: 'Page', label, info: '', to })),
    ...patients.map(p => ({
      kind: 'Patient',
      label: p.name,
      info: [
        p.age && `${p.age} years`,
        p.blood,
        p.phone,
        p.allergies && `allergy: ${p.allergies}`,
        p.cover?.partner
      ]
        .filter(Boolean)
        .join(', '),
      to:
        role === 'ADMIN'
          ? '/admin/billing'
          : role === 'RECEPTIONIST'
            ? '/receptionist/inquiry'
            : role === 'ACCOUNTANT'
              ? '/accounts'
              : role === 'NURSE'
                ? '/nurse'
                : undefined
    })),
    ...db.doctors.map(d => ({
      kind: 'Doctor',
      label: d.name,
      info: `${d.specialty}, ${d.chamber}`,
      to:
        role === 'ADMIN' ? '/admin/team' : role === 'PATIENT' ? `/book-appointment?doctor=${d.id}` : undefined
    })),
    ...db.medicines.map(m => ({
      kind: 'Medicine',
      label: m.name,
      info: `${m.generic}, ${tk(m.price)}, stock ${m.stock}`,
      to: role === 'PHARMACIST' ? '/pharmacy-admin/inventory' : `/pharmacy?q=${encodeURIComponent(m.name)}`
    })),
    ...appts.map(a => ({
      kind: 'Appointment',
      label: `${a.name ?? pname(a.patientId)}, ${a.date}`,
      info: `${db.doctors.find(d => d.id === a.doctorId)?.name}, ${a.time}, ${a.status}`,
      to: apptPage
    })),
    ...invoices.map(i => ({
      kind: 'Invoice',
      label: `${i.id} ${pname(i.patientId)}`,
      info: `${i.title}, ${tk(i.amount)}, ${i.paid ? 'paid' : 'due'}`,
      to: role === 'ADMIN' ? '/admin/billing' : role === 'ACCOUNTANT' ? '/accounts' : undefined,
      state: role === 'ACCOUNTANT' ? { patient: i.patientId } : { open: i.id }
    }))
  ]
  const term = q.trim().toLowerCase()
  const found = hits
    .filter(h => (term ? `${h.kind} ${h.label} ${h.info}`.toLowerCase().includes(term) : h.kind === 'Page'))
    .slice(0, 12)
  const jump = (h: Hit) => {
    go(h.to!, { state: h.state })
    close()
  }
  const pick = (h?: Hit) => {
    if (!h) return
    if (h.kind === 'Page' || (h.kind === 'Invoice' && h.to)) jump(h)
    else setShown(h)
  }
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex flex-1 items-center gap-2 rounded-full border bg-white px-3 py-2 text-sm text-slate-500 sm:max-w-xs"
      >
        <Search size={16} />
        Search<kbd className="ml-auto hidden text-xs sm:inline">Ctrl K</kbd>
      </button>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Search"
          className="fixed inset-0 z-[70] flex items-start justify-center bg-black/50 p-4 pt-20"
          onClick={close}
        >
          <div className="panel w-full max-w-lg space-y-2" onClick={e => e.stopPropagation()}>
            <input
              autoFocus
              aria-label="Search everything"
              placeholder="Patient, doctor, medicine, invoice or page"
              className="field"
              value={q}
              onChange={e => {
                setQ(e.target.value)
                setAt(0)
                setShown(null)
              }}
              onKeyDown={e => {
                if (e.key === 'ArrowDown') {
                  e.preventDefault()
                  setAt(Math.min(at + 1, found.length - 1))
                }
                if (e.key === 'ArrowUp') {
                  e.preventDefault()
                  setAt(Math.max(at - 1, 0))
                }
                if (e.key === 'Enter') pick(found[at])
              }}
            />
            {shown ? (
              <div className="space-y-2 text-sm">
                <p className="text-base font-bold">{shown.label}</p>
                <p>{shown.info || 'No more details.'}</p>
                <div className="flex gap-3">
                  {shown.to && (
                    <button className="btn" onClick={() => jump(shown)}>
                      Open page
                    </button>
                  )}
                  <button onClick={() => setShown(null)}>Back</button>
                </div>
              </div>
            ) : (
              <ul className="max-h-80 overflow-y-auto">
                {found.map((h, i) => (
                  <li key={i}>
                    <button
                      onClick={() => pick(h)}
                      onMouseEnter={() => setAt(i)}
                      className={`flex w-full justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm ${i === at ? 'bg-primary/15' : ''}`}
                    >
                      <span>{h.label}</span>
                      <span className="text-slate-500">{h.kind}</span>
                    </button>
                  </li>
                ))}
                {!found.length && <li className="p-2 text-sm">No matches.</li>}
              </ul>
            )}
          </div>
        </div>
      )}
    </>
  )
}
