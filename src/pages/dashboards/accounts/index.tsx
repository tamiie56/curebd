import { useLocation } from 'react-router-dom'
import Counter from './Counter'
import Deposits from './Deposits'
import Dues from './Dues'
import Register from './Register'
import Expenses from './Expenses'
import ProfitLoss from './ProfitLoss'
import { OpenShift, Requests } from './shared'
export default function Accounts() {
  const page = useLocation().pathname.split('/')[2]
  if (page === 'deposits') return <Deposits />
  if (page === 'dues') return <Dues />
  if (page === 'approvals')
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-extrabold">Discounts and refunds</h1>
        <p className="text-sm text-slate-500">
          Admin approves each request. Approved discounts apply to the bill at once; approved refunds are paid
          out here.
        </p>
        <OpenShift />
        <Requests />
      </div>
    )
  if (page === 'register') return <Register />
  if (page === 'expenses') return <Expenses />
  if (page === 'profit-loss') return <ProfitLoss />
  return <Counter />
}
