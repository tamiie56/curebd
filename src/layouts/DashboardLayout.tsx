import { Navigate, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { LogOut, Menu } from 'lucide-react'
import CommandPalette from '../components/CommandPalette'
import ThemeToggle from '../components/ThemeToggle'
import { home, roleLabel, useCure } from '../context/CureContext'
import { Logo } from '../components/ui'
import NotificationBell from '../components/NotificationBell'
import MyDuty from '../components/MyDuty'
import { extraPages } from '../pages/dashboards/office/routes'
import { LangToggle, useLang } from '../lang'
import FeedbackBox from '../components/FeedbackBox'
import type { Role } from '../types'
const menus: Partial<Record<Role, [string, string][]>> = {
  DOCTOR: [['Queue', '/doctor'], ['Schedule', '/doctor/schedule'], ['My duty', '/doctor/duty'], ['Diet orders', '/doctor/diet'], ['Round notes', '/doctor/rounds'], ['Certificates', '/doctor/certificates']],
  NURSE: [['Patients', '/nurse'], ['Handover', '/nurse/handover'], ['I/O and transfer', '/nurse/care'], ['Report fault', '/nurse/fault'], ['My duty', '/nurse/duty']],
  PHARMACIST: [['Dashboard', '/pharmacy-admin'], ['Inventory', '/pharmacy-admin/inventory'], ['Orders', '/pharmacy-admin/orders'], ['POS', '/pharmacy-admin/pos'], ['Returns', '/pharmacy-admin/returns'], ['My duty', '/pharmacy-admin/duty']],
  PATIENT: [['Overview', '/patient'], ['Appointments', '/patient/appointments'], ['Records', '/patient/records'], ['Orders', '/patient/orders'], ['Profile', '/patient/profile']],
  ADMIN: [['Dashboard', '/admin'], ['Team', '/admin/team'], ['HR and payroll', '/admin/hr'], ['Beds', '/admin/beds'], ['Transfers', '/admin/transfers'], ['Operation theatre', '/admin/ot'], ['Blood bank', '/admin/blood-bank'], ['Ambulance', '/admin/ambulance'], ['Billing', '/admin/billing'], ['Approvals', '/admin/approvals'], ['Suppliers', '/admin/suppliers'], ['Equipment', '/admin/assets'], ['Certificates', '/admin/records'], ['Payouts', '/admin/payouts'], ['Feedback', '/admin/feedback'], ['SMS log', '/admin/sms'], ['Settings', '/admin/settings']],
  STAFF: [['Emergency', '/staff'], ['Ambulance', '/staff/ambulance'], ['Blood bank', '/staff/blood-bank'], ['Lab', '/staff/lab'], ['Report fault', '/staff/fault'], ['My duty', '/staff/duty']],
  RECEPTIONIST: [['Front desk', '/receptionist'], ['Registration', '/receptionist/patients'], ['Inquiry', '/receptionist/inquiry'], ['Passes', '/receptionist/passes'], ['Admissions', '/receptionist/admissions'], ['My duty', '/receptionist/duty']],
  ACCOUNTANT: [['Billing counter', '/accounts'], ['Deposits', '/accounts/deposits'], ['Dues', '/accounts/dues'], ['Discharge clearance', '/accounts/clearance'], ['Discounts and refunds', '/accounts/approvals'], ['Cash register', '/accounts/register'], ['Expenses', '/accounts/expenses'], ['Profit and loss', '/accounts/profit-loss'], ['My duty', '/accounts/duty']],
  LAB_TECH: [['Lab queue', '/lab-tech']], RADIOLOGY: [['Imaging queue', '/radiology']], DELIVERY: [['My tasks', '/delivery']], DIETARY: [['Meals', '/dietary']],
  DRIVER: [['My trips', '/driver']], SECURITY: [['Gate desk', '/security']],
  HOUSEKEEPING: [['Bed turnaround', '/housekeeping'], ['Laundry', '/housekeeping/laundry'], ['Waste log', '/housekeeping/waste'], ['Transport', '/housekeeping/transport'], ['Report fault', '/housekeeping/fault'], ['My duty', '/housekeeping/duty']] }
export default function DashboardLayout({ role }: { role: Role }) {
  const { user, logout } = useCure()
  const go = useNavigate()
  const { pathname } = useLocation()
  const { t } = useLang()
  const [drawer, setDrawer] = useState(false)
  useEffect(() => setDrawer(false), [pathname])
  if (!user) return <Navigate to="/auth" replace />
  if (user.role !== role) return <Navigate to={home[user.role]} replace />
  return <div className="min-h-screen md:flex">
    {drawer && <div className="fixed inset-0 z-40 bg-black/50 md:hidden" onClick={() => setDrawer(false)} />}
    <aside className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col items-start gap-6 overflow-y-auto border-r border-slate-200 bg-white p-4 transition-all md:visible md:static md:w-60 md:translate-x-0 print:hidden ${drawer ? '' : 'invisible -translate-x-full'}`}>
      <Logo /><div><p className="font-bold">{user.name}</p><p className="text-sm text-accent">{roleLabel[role]}</p></div>
      <nav className="flex w-full flex-col gap-1">{menus[role]?.map(([n, to]) =>
        <NavLink key={to} to={to} end className={({ isActive }) => `rounded-xl px-3 py-2 text-sm font-medium ${isActive ? 'bg-primary/10 font-bold text-ink' : 'hover:bg-ice'}`}>{role === 'PATIENT' ? t(n) : n}</NavLink>)}</nav>
      <button onClick={() => { logout(); go('/auth') }} className="mt-auto flex items-center gap-2 text-sm text-slate-600"><LogOut size={16} />Sign out</button>
    </aside>
    <main className="min-w-0 flex-1 p-4 pb-24 md:p-8">
      <div className="mb-4 flex items-center gap-2 print:hidden">
        <button className="rounded-full border bg-white p-2 md:hidden" aria-label="Open menu" aria-expanded={drawer} onClick={() => setDrawer(true)}><Menu size={18} /></button>
        <CommandPalette key={user.id} pages={menus[role] ?? []} /><span className="ml-auto" />{role === 'PATIENT' && <LangToggle />}<ThemeToggle /><NotificationBell key={`bell-${user.id}`} /></div>
      {pathname === `${home[role]}/duty` ? <MyDuty /> : extraPages[pathname] ?? <>{<Outlet />}{pathname === '/patient' && <FeedbackBox />}</>}</main></div>
}
