import { useCure } from '../../../context/CureContext'
import { Board, tk } from '../../../components/ui'
export default function Dashboard() {
  const { db, user } = useCure()
  const patient = (id: string) => db.patients.find(p => p.id === id)?.name ?? '-'
  const doctor = (id: string) => db.doctors.find(d => d.id === id)?.name ?? '-'
  void [user, patient, doctor, tk]
  return <Board title="Admitted patients" stats={[["Admitted", db.admissions.filter(a => !a.discharged).length]]} head={["Patient", "Bed or cabin", "Since"]} rows={db.admissions.filter(a => !a.discharged).map(a => [patient(a.patientId), a.unit, a.since])} />
}
