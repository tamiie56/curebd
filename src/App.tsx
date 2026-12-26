import { lazy, Suspense, type ComponentType } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import PublicLayout from './layouts/PublicLayout'
import DashboardLayout from './layouts/DashboardLayout'
import RoleSwitcher from './components/RoleSwitcher'
import MyDuty from './components/MyDuty'
import FeedbackBox from './components/FeedbackBox'
import { extraPages } from './pages/dashboards/office/routes'
import { home } from './context/CureContext'
import type { Role } from './types'

const Home = lazy(() => import('./pages/public/Home'))
const Pharmacy = lazy(() => import('./pages/pharmacy/Pharmacy'))
const BookAppointment = lazy(() => import('./pages/public/BookAppointment'))
const Checkout = lazy(() => import('./pages/pharmacy/Checkout'))
const Auth = lazy(() => import('./pages/Auth'))
const LabTests = lazy(() => import('./pages/public/LabTests'))
const Legal = lazy(() => import('./pages/public/Legal'))
const BloodBank = lazy(() => import('./pages/public/BloodBank'))
const Admin = lazy(() => import('./pages/dashboards/admin'))
const Doctor = lazy(() => import('./pages/dashboards/doctor'))
const Nurse = lazy(() => import('./pages/dashboards/nurse'))
const Staff = lazy(() => import('./pages/dashboards/staff'))
const PharmacyAdmin = lazy(() => import('./pages/dashboards/pharmacy-admin'))
const Patient = lazy(() => import('./pages/dashboards/patient'))
const Receptionist = lazy(() => import('./pages/dashboards/receptionist'))
const Accounts = lazy(() => import('./pages/dashboards/accounts'))
const Housekeeping = lazy(() => import('./pages/dashboards/housekeeping'))
const QueueDisplay = lazy(() => import('./pages/display/QueueDisplay'))
const LabTech = lazy(() => import('./pages/dashboards/ops/LabTech'))
const Radiology = lazy(() => import('./pages/dashboards/ops/Radiology'))
const Delivery = lazy(() => import('./pages/dashboards/ops/Delivery'))
const Dietary = lazy(() => import('./pages/dashboards/ops/Dietary'))
const Driver = lazy(() => import('./pages/dashboards/ops/Driver'))
const Security = lazy(() => import('./pages/dashboards/ops/Security'))
const Branches = lazy(() => import('./features/Branches'))
const Surgery = lazy(() => import('./features/Surgery'))
const Centers = lazy(() => import('./features/Centers'))
const Careers = lazy(() => import('./features/Careers'))
const News = lazy(() => import('./features/News'))
const AdminExtras = lazy(() => import('./features/AdminExtras'))

const withExtras = (Panel: ComponentType) =>
  function PanelWithExtras() {
    const { pathname } = useLocation()
    return (
      <>
        <Panel />
        {pathname === '/patient' ? (
          <FeedbackBox flush />
        ) : (
          pathname !== '/admin/settings' && <AdminExtras path={pathname} />
        )}
      </>
    )
  }
const panels: [Role, ComponentType][] = [
  ['ADMIN', withExtras(Admin)],
  ['DOCTOR', Doctor],
  ['NURSE', Nurse],
  ['STAFF', Staff],
  ['PHARMACIST', PharmacyAdmin],
  ['PATIENT', withExtras(Patient)],
  ['RECEPTIONIST', withExtras(Receptionist)],
  ['ACCOUNTANT', Accounts],
  ['HOUSEKEEPING', Housekeeping],
  ['LAB_TECH', LabTech],
  ['RADIOLOGY', Radiology],
  ['DELIVERY', Delivery],
  ['DIETARY', () => <Dietary />],
  ['DRIVER', Driver],
  ['SECURITY', Security]
]
export default function App() {
  const tv = useLocation().pathname.startsWith('/display/')
  return (
    <>
      <Suspense
        fallback={
          <p role="status" className="p-6">
            Loading...
          </p>
        }
      >
        <Routes>
          <Route path="/display/queue" element={<QueueDisplay />} />
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/branches" element={<Branches />} />
            <Route path="/surgery" element={<Surgery />} />
            <Route path="/centers" element={<Centers />} />
            <Route path="/careers" element={<Careers />} />
            <Route path="/news" element={<News />} />
            <Route path="/doctors" element={<Home key="doctors" page="doctors" />} />
            <Route path="/departments" element={<Home key="departments" page="departments" />} />
            <Route path="/about" element={<Home key="about" page="about" />} />
            <Route path="/pharmacy" element={<Pharmacy />} />
            <Route path="/pharmacy/checkout" element={<Checkout />} />
            <Route path="/book-appointment" element={<BookAppointment />} />
            <Route path="/lab-tests" element={<LabTests />} />
            {['/privacy-policy', '/terms'].map(path => (
              <Route key={path} path={path} element={<Legal />} />
            ))}
            <Route path="/blood-bank" element={<BloodBank />} />
          </Route>
          <Route path="/auth" element={<Auth />} />
          {panels.map(([role, Page]) => (
            <Route key={role} path={home[role]} element={<DashboardLayout role={role} />}>
              <Route index element={<Page />} />
              <Route path="duty" element={<MyDuty />} />
              {Object.entries(extraPages)
                .filter(([path]) => path.startsWith(`${home[role]}/`))
                .map(([path, element]) => (
                  <Route key={path} path={path.slice(home[role].length + 1)} element={element} />
                ))}
              <Route path="*" element={<Page />} />
            </Route>
          ))}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
      {!tv && <RoleSwitcher />}
    </>
  )
}
