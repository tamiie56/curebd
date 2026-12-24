import { useLocation } from 'react-router-dom'
import Turnover from './Turnover'
import Laundry from './Laundry'
import Waste from './Waste'
import Transport from './Transport'
export default function Housekeeping() {
  const page = useLocation().pathname.split('/')[2]
  if (page === 'laundry') return <Laundry />
  if (page === 'waste') return <Waste />
  if (page === 'transport') return <Transport />
  return <Turnover />
}
