import { useCure } from '../../../context/CureContext'
import { Board } from '../../../components/ui'
export default function Dashboard() {
  const { db, user } = useCure()
  const patient = (id: string) => db.patients.find(p => p.id === id)?.name ?? '-'
  const mine = db.appointments.filter(a => a.doctorId === user?.id)
  const reports = db.labTests.filter(l => l.status === 'Ready' && mine.some(a => a.patientId === l.patientId))
  return <div className="space-y-10">
    <Board title="My appointments" stats={[['Booked', mine.length]]} head={['Patient', 'Date', 'Time', 'Status']} rows={mine.map(a => [patient(a.patientId), a.date, a.time, a.status])} />
    <Board title="Patient lab reports" stats={[['Ready', reports.length]]} head={['Patient', 'Test', 'Result']} rows={reports.map(l => [patient(l.patientId), l.test, l.result ?? '-'])} /></div>
}
