import SmsLog from './SmsLog'
import Ward from '../ops/Ward'
import Returns from './Returns'
import Clearance from './Clearance'
import CrossMatch from './CrossMatch'
import BloodDesk from '../../../components/BloodDesk'
import Certificates from '../../../components/Certificates'
import FeedbackDesk from './FeedbackDesk'
import Suppliers from './Suppliers'
import Payouts from './Payouts'
import Assets from './Assets'
import Dietary from '../ops/Dietary'
/** Pages that the dashboard layout serves itself, by path. */
export const extraPages: Record<string, JSX.Element> = {
  '/doctor/rounds': <Ward key="r" view="rounds" />, '/nurse/care': <Ward key="c" view="care" />, '/admin/transfers': <Ward key="t" view="transfers" />,
  '/pharmacy-admin/returns': <Returns />, '/accounts/clearance': <Clearance />, '/admin/blood-bank': <><BloodDesk /><CrossMatch /></>,
  '/admin/sms': <SmsLog />, '/admin/suppliers': <Suppliers />, '/admin/assets': <Assets />, '/admin/records': <Certificates types={['Birth', 'Death', 'Discharge']} />, '/admin/payouts': <Payouts />, '/admin/feedback': <FeedbackDesk />,
  '/doctor/certificates': <Certificates types={['Fitness', 'Discharge']} />, '/doctor/diet': <Dietary orders />,
  '/staff/fault': <Assets report />, '/nurse/fault': <Assets report />, '/housekeeping/fault': <Assets report />
}
