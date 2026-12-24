import { useCure } from '../../../context/CureContext'
import { Board, tk } from '../../../components/ui'
export default function Dashboard() {
  const { db, user } = useCure()
  const patient = (id: string) => db.patients.find(p => p.id === id)?.name ?? '-'
  const doctor = (id: string) => db.doctors.find(d => d.id === id)?.name ?? '-'
  void [user, patient, doctor, tk]
  return <Board title="Hospital overview" stats={[["Users", db.users.length], ["Appointments", db.appointments.length], ["Unpaid", tk(db.invoices.filter(i => !i.paid).reduce((s, i) => s + i.amount, 0))]]} head={["Name", "Email", "Role"]} rows={db.users.map(u => [u.name, u.email, u.role])} />
}
