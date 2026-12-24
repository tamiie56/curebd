import { useCure } from '../../../context/CureContext'
import { Board, tk } from '../../../components/ui'
export default function Dashboard() {
  const { db, user } = useCure()
  const patient = (id: string) => db.patients.find(p => p.id === id)?.name ?? '-'
  const doctor = (id: string) => db.doctors.find(d => d.id === id)?.name ?? '-'
  void [user, patient, doctor, tk]
  return <Board title="My appointments" stats={[["Booked", db.appointments.filter(a => a.doctorId === user?.id).length]]} head={["Patient", "Date", "Time", "Status"]} rows={db.appointments.filter(a => a.doctorId === user?.id).map(a => [patient(a.patientId), a.date, a.time, a.status])} />
}
