import { useLocation } from 'react-router-dom'
import { useCure } from '../../../context/CureContext'
import { Board, tk } from '../../../components/ui'
import { expiry, isLow } from './stock'
import Inventory from './Inventory'
import Orders from './Orders'
import Pos from './Pos'
export default function PharmacyAdmin() {
  const { db } = useCure()
  const page = useLocation().pathname.split('/')[2]
  if (page === 'inventory') return <Inventory />
  if (page === 'orders') return <Orders />
  if (page === 'pos') return <Pos />
  const day = new Date().toLocaleDateString('en-GB')
  const pos = db.sales.filter(s => new Date(s.date).toLocaleDateString('en-GB') === day)
  return (
    <div className="space-y-8">
      <Board
        title="Pharmacy dashboard"
        stats={[
          ['Today’s online orders', db.orders.filter(o => o.date === day).length],
          [
            'Pending prescription orders',
            db.orders.filter(o => o.status === 'PENDING' && (o.prescription || o.note)).length
          ],
          ['POS sales today', tk(pos.reduce((s, x) => s + x.total, 0))]
        ]}
        head={['Low stock', 'Company', 'Units left']}
        rows={db.medicines.filter(isLow).map(m => [m.name, m.brand, m.stock])}
      />
      <Board
        title="Expiry alerts"
        stats={[['Within 90 days or expired', db.medicines.filter(expiry).length]]}
        head={['Medicine', 'Batch', 'Expiry', 'Alert']}
        rows={db.medicines.filter(expiry).map(m => [m.name, m.batch, m.expiry, expiry(m)])}
      />
    </div>
  )
}
