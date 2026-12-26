import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import PublicLayout from './layouts/PublicLayout'
import DashboardLayout from './layouts/DashboardLayout'
import RoleSwitcher from './components/RoleSwitcher'
import Home from './pages/public/Home'
import { Branches, Surgery, Centers, Careers, News } from './features'
import Pharmacy from './pages/pharmacy/Pharmacy'
import BookAppointment from './pages/public/BookAppointment'
import Checkout from './pages/pharmacy/Checkout'
import Auth from './pages/Auth'
import LabTests from './pages/public/LabTests'
import BloodBank from './pages/public/BloodBank'
import Admin from './pages/dashboards/admin'
import Doctor from './pages/dashboards/doctor'
import Nurse from './pages/dashboards/nurse'
import Staff from './pages/dashboards/staff'
import PharmacyAdmin from './pages/dashboards/pharmacy-admin'
import Patient from './pages/dashboards/patient'
import Receptionist from './pages/dashboards/receptionist'
import Accounts from './pages/dashboards/accounts'
import Housekeeping from './pages/dashboards/housekeeping'
import QueueDisplay from './pages/display/QueueDisplay'
import LabTech from './pages/dashboards/ops/LabTech'
import Radiology from './pages/dashboards/ops/Radiology'
import Delivery from './pages/dashboards/ops/Delivery'
import Dietary from './pages/dashboards/ops/Dietary'
import Driver from './pages/dashboards/ops/Driver'
import Security from './pages/dashboards/ops/Security'
import { home } from './context/CureContext'
import type { Role } from './types'
const panels: [Role, () => JSX.Element][] = [['ADMIN', Admin], ['DOCTOR', Doctor], ['NURSE', Nurse], ['STAFF', Staff], ['PHARMACIST', PharmacyAdmin], ['PATIENT', Patient], ['RECEPTIONIST', Receptionist], ['ACCOUNTANT', Accounts], ['HOUSEKEEPING', Housekeeping], ['LAB_TECH', LabTech], ['RADIOLOGY', Radiology], ['DELIVERY', Delivery], ['DIETARY', () => <Dietary />], ['DRIVER', Driver], ['SECURITY', Security]]
export default function App() {
  const tv = useLocation().pathname.startsWith('/display/')
  return <><Routes>
    <Route path="/display/queue" element={<QueueDisplay />} />
    <Route element={<PublicLayout />}><Route path="/" element={<Home />} /><Route path="/branches" element={<Branches />} /><Route path="/surgery" element={<Surgery />} /><Route path="/centers" element={<Centers />} /><Route path="/careers" element={<Careers />} /><Route path="/news" element={<News />} /><Route path="/doctors" element={<Home key="doctors" page="doctors" />} /><Route path="/departments" element={<Home key="departments" page="departments" />} /><Route path="/about" element={<Home key="about" page="about" />} /><Route path="/pharmacy" element={<Pharmacy />} /><Route path="/pharmacy/checkout" element={<Checkout />} /><Route path="/book-appointment" element={<BookAppointment />} /><Route path="/lab-tests" element={<LabTests />} /><Route path="/blood-bank" element={<BloodBank />} /></Route>
    <Route path="/auth" element={<Auth />} />
    {panels.map(([role, Page]) => <Route key={role} path={`${home[role]}/*`} element={<DashboardLayout role={role} />}><Route path="*" element={<Page />} /></Route>)}
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>{!tv && <RoleSwitcher />}</>
}
