import { useLocation } from 'react-router-dom'
import Desk from './Desk'
import Registration from './Registration'
import Passes from './Passes'
import Inquiry from './Inquiry'
import Admissions from './Admissions'
export default function Receptionist() {
  const page = useLocation().pathname.split('/')[2]
  if (page === 'patients') return <Registration />
  if (page === 'passes') return <Passes />
  if (page === 'inquiry') return <Inquiry />
  if (page === 'admissions') return <Admissions />
  return <Desk />
}
