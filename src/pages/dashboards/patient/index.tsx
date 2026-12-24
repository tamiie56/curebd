import { useCure } from '../../../context/CureContext'
import { Board, tk } from '../../../components/ui'
export default function Dashboard() {
  const { db, user } = useCure()
  const patient = (id: string) => db.patients.find(p => p.id === id)?.name ?? '-'
  const doctor = (id: string) => db.doctors.find(d => d.id === id)?.name ?? '-'
  void [user, patient, doctor, tk]
  return <Board title="My health" stats={[["Prescriptions", db.prescriptions.filter(r => r.patientId === user?.id).length], ["Lab reports", db.labTests.filter(l => l.patientId === user?.id).length]]} head={["Doctor", "Date", "Time", "Status"]} rows={db.appointments.filter(a => a.patientId === user?.id).map(a => [doctor(a.doctorId), a.date, a.time, a.status])} />
}
