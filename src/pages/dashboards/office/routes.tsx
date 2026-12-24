import Certificates from '../../../components/Certificates'
import FeedbackDesk from './FeedbackDesk'
import Suppliers from './Suppliers'
import Payouts from './Payouts'
import Assets from './Assets'
import Dietary from '../ops/Dietary'
/** Pages that the dashboard layout serves itself, by path. */
export const extraPages: Record<string, JSX.Element> = {
  '/admin/suppliers': <Suppliers />, '/admin/assets': <Assets />, '/admin/records': <Certificates types={['Birth', 'Death', 'Discharge']} />, '/admin/payouts': <Payouts />, '/admin/feedback': <FeedbackDesk />,
  '/doctor/certificates': <Certificates types={['Fitness', 'Discharge']} />, '/doctor/diet': <Dietary orders />,
  '/staff/fault': <Assets report />, '/nurse/fault': <Assets report />, '/housekeeping/fault': <Assets report />
}
