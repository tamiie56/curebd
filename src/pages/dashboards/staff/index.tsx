import { useState, type FormEvent } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useCure } from '../../../context/CureContext'
import { tk } from '../../../components/ui'
import BloodDesk from '../../../components/BloodDesk'
import AmbulanceDispatch from '../../../components/AmbulanceDispatch'
import Emergency from './Emergency'
import CoverForm from '../../../components/CoverForm'
import BedGrid from '../../../components/BedGrid'
import { slots, today } from '../../../utils'
export default function Staff() {
  const { db, update, bill, book } = useCure()
  const page = useLocation().pathname.split('/')[2]
  const [date, setDate] = useState(today())
  const patient = (id: string) => db.patients.find(p => p.id === id)?.name ?? '-'
  const form = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>; e.currentTarget.reset(); return f }
  const checkIn = (id: string) => update(d => {
    const a = d.appointments.find(x => x.id === id)!
    const token = a.token ?? Math.max(0, ...d.appointments.filter(x => x.doctorId === a.doctorId && x.date === a.date).map(x => x.token ?? 0)) + 1
    return { appointments: d.appointments.map(x => x.id === id ? { ...x, token, status: 'Checked-in' as const } : x), invoices: bill(d, a.patientId, 'Consultation fee', d.doctors.find(x => x.id === a.doctorId)?.fee ?? 0) }
  }, 'Patient checked in')
  const walkIn = (e: FormEvent<HTMLFormElement>) => {
    const f = form(e), doc = db.doctors.find(d => d.id === f.doctorId)!
    const time = slots(doc, today(), db.appointments)[0] ?? `Walk-in ${db.appointments.filter(a => a.doctorId === doc.id && a.date === today()).length + 1}`
    const a = book({ doctorId: doc.id, name: f.name, phone: f.phone, date: today(), time })
    if (a) { checkIn(a.id); setDate(today()) }
  }
  const admit = (e: FormEvent<HTMLFormElement>) => {
    const f = form(e)
    update(d => ({ beds: d.beds.map(b => b.id === f.unit ? { ...b, status: 'Occupied' as const } : b),
      admissions: [...d.admissions, { id: `ad${Date.now()}`, patientId: f.patientId, unit: f.unit, type: f.unit.startsWith('Cabin') ? 'Cabin' as const : f.unit.startsWith('ICU') ? 'ICU' as const : 'Ward' as const, since: today() }] }), `Admitted to ${f.unit}`)
  }
  const discharge = (id: string) => update(d => {
    const a = d.admissions.find(x => x.id === id)!
    const days = Math.max(1, Math.ceil((Date.parse(today()) - Date.parse(a.since)) / 864e5))
    const rate = { Ward: 800, Cabin: 3000, ICU: 9000 }[a.type]
    return { admissions: d.admissions.map(x => x.id === id ? { ...x, discharged: today() } : x), beds: d.beds.map(b => b.id === a.unit ? { ...b, status: 'Cleaning' as const } : b), invoices: bill(d, a.patientId, `Admission, ${days} day(s)`, days * rate) }
  }, 'Patient discharged')
  const report = (e: FormEvent<HTMLFormElement>, id: string) => {
    const { result } = form(e)
    update(d => { const t = d.labTests.find(x => x.id === id)!; return { labTests: d.labTests.map(x => x.id === id ? { ...x, result, status: 'Ready' as const } : x), invoices: bill(d, t.patientId, `Lab: ${t.test}`, t.price) } }, 'Lab report ready')
  }
  if (page === 'emergency') return <Emergency />
  if (page === 'ambulance') return <AmbulanceDispatch />
  if (page === 'blood-bank') return <BloodDesk />
  if (page === 'admissions') {
    const active = db.admissions.filter(a => !a.discharged)
    return <div className="space-y-5"><h1 className="text-2xl font-extrabold">Admission and discharge</h1>
      <form onSubmit={admit} className="panel flex flex-wrap gap-2">
        <select required name="patientId" aria-label="Patient" className="field !w-56"><option value="">Patient</option>{db.patients.filter(p => !active.some(a => a.patientId === p.id)).map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
        <select required name="unit" aria-label="Bed" className="field !w-56"><option value="">Available bed</option>{db.beds.filter(b => b.status === 'Available' && b.type !== 'Emergency').map(b => <option key={b.id}>{b.id}</option>)}</select><button className="btn">Admit patient</button></form>
      <ul className="panel divide-y">{active.map(a => <li key={a.id} className="flex justify-between py-2"><span>{patient(a.patientId)}, {a.unit}, since {a.since}</span><button className="text-red-600" onClick={() => discharge(a.id)}>Discharge</button></li>)}</ul><CoverForm /><BedGrid /></div>
  }
  if (page === 'lab') return <div className="space-y-3"><h1 className="text-2xl font-extrabold">Diagnostic lab queue</h1>{db.labTests.map(t => <div key={t.id} className="panel"><p><b>{t.test}</b>, {patient(t.patientId)}, {tk(t.price)}, {t.status}{t.home && `. Home collection: ${t.home}`}</p>
    {t.status === 'Ready' ? <p className="text-sm">{t.result ?? 'No result text recorded.'}</p> : <form onSubmit={e => report(e, t.id)} className="mt-2 flex gap-2"><input required name="result" aria-label="Result" placeholder="Enter test result" className="field" /><button className="btn whitespace-nowrap">Report Ready</button></form>}</div>)}</div>
  return <div className="space-y-6"><h1 className="text-2xl font-extrabold">Appointment queue</h1>
    <form onSubmit={walkIn} className="panel grid gap-2 sm:grid-cols-4"><input required name="name" placeholder="Walk-in patient" className="field" /><input required name="phone" type="tel" pattern="01[3-9][0-9]{8}" placeholder="01XXXXXXXXX" className="field" />
      <select required name="doctorId" aria-label="Doctor" className="field"><option value="">Doctor</option>{db.doctors.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}</select><button className="btn">Add walk-in</button></form>
    <input type="date" aria-label="Queue date" className="field !w-48" value={date} onChange={e => setDate(e.target.value)} />
    <ul className="panel divide-y">{db.appointments.filter(a => a.date === date).map(a => <li key={a.id} className="flex flex-wrap justify-between gap-2 py-3"><span><b>Token {a.token ?? '-'}</b> {a.name ?? patient(a.patientId)}, {db.doctors.find(d => d.id === a.doctorId)?.name}, {a.time}</span>
      {a.status === 'Checked-in' ? <span className="font-bold text-green-800">Checked-in, waiting for doctor</span> : a.status === 'Done' || a.status === 'Cancelled' || a.status === 'In Consultation' ? <span>{a.status}</span> : <button className="btn" onClick={() => checkIn(a.id)}>Verify and check in</button>}</li>)}
      {!db.appointments.some(a => a.date === date) && <li>No appointments on this date.</li>}</ul>
    <p className="panel flex flex-wrap justify-between gap-3"><span><b>{db.ambulance.filter(a => a.status === 'REQUESTED').length}</b> ambulance call(s) waiting for a driver</span><Link className="font-bold text-primary" to="/staff/ambulance">Open dispatch</Link></p></div>
}
