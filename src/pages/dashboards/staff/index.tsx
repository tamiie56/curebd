import { useCure } from '../../../context/CureContext'
import { Board, tk } from '../../../components/ui'
export default function Dashboard() {
  const { db } = useCure()
  const patient = (id: string) => db.patients.find(p => p.id === id)?.name ?? '-'
  const doctor = (id: string) => db.doctors.find(d => d.id === id)?.name ?? '-'
  return <div className="space-y-10">
    <Board title="Appointments" stats={[['Total', db.appointments.length]]} head={['Token', 'Patient', 'Doctor', 'Date', 'Time', 'Status']} rows={db.appointments.map(a => [a.token ?? '-', a.name ?? patient(a.patientId), doctor(a.doctorId), a.date, a.time, a.status])} />
    <Board title="Ambulance requests" stats={[['Requests', db.ambulance.length]]} head={['Caller', 'Phone', 'Pickup', 'Status']} rows={db.ambulance.map(a => [a.caller, a.phone, a.pickup, a.status])} />
    <Board title="Lab tests" stats={[['Pending', db.labTests.filter(l => l.status === 'Pending').length]]} head={['Patient', 'Test', 'Fee', 'Status']} rows={db.labTests.map(l => [patient(l.patientId), l.test, tk(l.price), l.status])} />
  </div>
}
