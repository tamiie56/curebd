import { useCure } from '../../../context/CureContext'
import { Board, tk } from '../../../components/ui'
export default function Dashboard() {
  const { db, user } = useCure()
  const patient = (id: string) => db.patients.find(p => p.id === id)?.name ?? '-'
  const doctor = (id: string) => db.doctors.find(d => d.id === id)?.name ?? '-'
  void [user, patient, doctor, tk]
  return <Board title="Reception and lab" stats={[["Pending tests", db.labTests.filter(l => l.status === "Pending").length], ["Ambulance requests", db.ambulance.length]]} head={["Patient", "Test", "Fee", "Status"]} rows={db.labTests.map(l => [patient(l.patientId), l.test, tk(l.price), l.status])} />
}
