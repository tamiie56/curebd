import { useCure } from '../../../context/CureContext'
import { Board, tk } from '../../../components/ui'
export default function Dashboard() {
  const { db, user } = useCure()
  const patient = (id: string) => db.patients.find(p => p.id === id)?.name ?? '-'
  const doctor = (id: string) => db.doctors.find(d => d.id === id)?.name ?? '-'
  void [user, patient, doctor, tk]
  return <Board title="Medicine stock" stats={[["Products", db.medicines.length], ["Low stock", db.medicines.filter(m => m.stock < 20).length], ["Orders", db.orders.length]]} head={["Medicine", "Company", "Price", "Stock"]} rows={db.medicines.map(m => [m.name, m.brand, tk(m.price), m.stock])} />
}
