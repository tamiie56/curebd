import { useCure } from '../../../context/CureContext'
import RxSheet from '../../../components/RxSheet'
import { Board, tk } from '../../../components/ui'
export default function Dashboard() {
  const { db, user } = useCure()
  const patient = (id: string) => db.patients.find(p => p.id === id)?.name ?? '-'
  const doctor = (id: string) => db.doctors.find(d => d.id === id)?.name ?? '-'
  void [user, patient, doctor, tk]
  return <div className="space-y-10"><Board title="My health" stats={[["Prescriptions", db.prescriptions.filter(r => r.patientId === user?.id).length], ["Lab reports", db.labTests.filter(l => l.patientId === user?.id).length]]} head={["Doctor", "Date", "Time", "Status"]} rows={db.appointments.filter(a => a.patientId === user?.id).map(a => [doctor(a.doctorId), a.date, a.time, a.status])} />
    <Board title="Order history" stats={[['Orders', db.orders.filter(o => o.patientId === user?.id).length]]} head={['Order', 'Date', 'Total', 'Status']} rows={db.orders.filter(o => o.patientId === user?.id).map(o => [o.id, o.date, o.total ? tk(o.total) : 'To be confirmed', o.status])} />
    <Board title="Lab reports" stats={[['Ready', db.labTests.filter(l => l.patientId === user?.id && l.status === 'Ready').length]]} head={['Test', 'Status', 'Result']} rows={db.labTests.filter(l => l.patientId === user?.id).map(l => [l.test, l.status, l.result ?? '-'])} />
    {db.prescriptions.filter(r => r.patientId === user?.id).map(r => <RxSheet key={r.id} rx={r} />)}
  </div>
}
