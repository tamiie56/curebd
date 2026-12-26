import { type FormEvent } from 'react'
import { useCure } from '../../../context/CureContext'
import BedGrid from '../../../components/BedGrid'
import CoverForm from '../../../components/CoverForm'
import { BED_RATE, formData, stayDays, today } from '../../../utils'

export default function Admissions() {
  const { db, update, bill } = useCure()
  const patient = (id: string) => db.patients.find(p => p.id === id)?.name ?? '-'
  const active = db.admissions.filter(a => !a.discharged)
  const admit = (e: FormEvent<HTMLFormElement>) => {
    const f = formData(e),
      form = e.currentTarget
    update(
      d =>
        d.beds.find(b => b.id === f.unit)?.status !== 'Available'
          ? {}
          : {
              beds: d.beds.map(b => (b.id === f.unit ? { ...b, status: 'Occupied' as const } : b)),
              admissions: [
                ...d.admissions,
                {
                  id: `ad${Date.now()}`,
                  patientId: f.patientId,
                  unit: f.unit,
                  type: f.unit.startsWith('Cabin')
                    ? ('Cabin' as const)
                    : f.unit.startsWith('ICU')
                      ? ('ICU' as const)
                      : ('Ward' as const),
                  since: today()
                }
              ]
            },
      `Admitted to ${f.unit}`
    )
    form.reset()
  }
  const discharge = (id: string) =>
    update(d => {
      const a = d.admissions.find(x => x.id === id && !x.discharged)
      if (!a) return {}
      const days = stayDays(a.since)
      return {
        admissions: d.admissions.map(x => (x.id === id ? { ...x, discharged: today() } : x)),
        beds: d.beds.map(b => (b.id === a.unit ? { ...b, status: 'Dirty' as const } : b)),
        invoices: bill(d, a.patientId, `Admission, ${days} day(s)`, days * BED_RATE[a.type])
      }
    }, 'Patient discharged')
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold">Admission and discharge</h1>
      <form onSubmit={admit} className="panel flex flex-wrap gap-2">
        <select required name="patientId" aria-label="Patient" className="field !w-56">
          <option value="">Patient</option>
          {db.patients
            .filter(p => !active.some(a => a.patientId === p.id))
            .map(p => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
        </select>
        <select required name="unit" aria-label="Bed" className="field !w-56">
          <option value="">Available bed</option>
          {db.beds
            .filter(b => b.status === 'Available' && b.type !== 'Emergency')
            .map(b => (
              <option key={b.id}>{b.id}</option>
            ))}
        </select>
        <button className="btn">Admit patient</button>
      </form>
      <ul className="panel divide-y">
        {!active.length && <li className="text-sm">No patient is admitted.</li>}
        {active.map(a => (
          <li key={a.id} className="flex flex-wrap justify-between gap-2 py-2">
            <span>
              {patient(a.patientId)}, {a.unit}, since {a.since}
            </span>
            <button
              className="text-red-600"
              onClick={() => confirm(`Discharge ${patient(a.patientId)} from ${a.unit}?`) && discharge(a.id)}
            >
              Discharge
            </button>
          </li>
        ))}
      </ul>
      <CoverForm />
      <BedGrid />
    </div>
  )
}
