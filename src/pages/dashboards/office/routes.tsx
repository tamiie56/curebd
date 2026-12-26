import { lazy } from 'react'

const SmsLog = lazy(() => import('./SmsLog'))
const Ward = lazy(() => import('../ops/Ward'))
const Returns = lazy(() => import('./Returns'))
const Clearance = lazy(() => import('./Clearance'))
const CrossMatch = lazy(() => import('./CrossMatch'))
const BloodDesk = lazy(() => import('../../../components/BloodDesk'))
const Certificates = lazy(() => import('../../../components/Certificates'))
const FeedbackDesk = lazy(() => import('./FeedbackDesk'))
const Suppliers = lazy(() => import('./Suppliers'))
const Payouts = lazy(() => import('./Payouts'))
const Assets = lazy(() => import('./Assets'))
const Dietary = lazy(() => import('../ops/Dietary'))
/** Pages that are routed by path, next to each role panel. */
export const extraPages: Record<string, JSX.Element> = {
  '/doctor/rounds': <Ward key="r" view="rounds" />,
  '/nurse/care': <Ward key="c" view="care" />,
  '/admin/transfers': <Ward key="t" view="transfers" />,
  '/pharmacy-admin/returns': <Returns />,
  '/accounts/clearance': <Clearance />,
  '/admin/blood-bank': (
    <>
      <BloodDesk />
      <CrossMatch />
    </>
  ),
  '/admin/sms': <SmsLog />,
  '/admin/suppliers': <Suppliers />,
  '/admin/assets': <Assets />,
  '/admin/records': <Certificates types={['Birth', 'Death', 'Discharge']} />,
  '/admin/payouts': <Payouts />,
  '/admin/feedback': <FeedbackDesk />,
  '/doctor/certificates': <Certificates types={['Fitness', 'Discharge']} />,
  '/doctor/diet': <Dietary orders />,
  '/staff/fault': <Assets report />,
  '/nurse/fault': <Assets report />,
  '/housekeeping/fault': <Assets report />
}
