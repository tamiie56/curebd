import { Navigate, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import { home, useCure } from '../context/CureContext'
import { Logo } from '../components/ui'
import type { Role } from '../types'
const menus: Partial<Record<Role, [string, string][]>> = {
  DOCTOR: [['Queue', '/doctor'], ['Schedule', '/doctor/schedule']],
  NURSE: [['Patients', '/nurse'], ['Handover', '/nurse/handover']],
  PHARMACIST: [['Dashboard', '/pharmacy-admin'], ['Inventory', '/pharmacy-admin/inventory'], ['Orders', '/pharmacy-admin/orders'], ['POS', '/pharmacy-admin/pos']],
  PATIENT: [['Overview', '/patient'], ['Appointments', '/patient/appointments'], ['Records', '/patient/records'], ['Orders', '/patient/orders'], ['Profile', '/patient/profile']],
  ADMIN: [['Dashboard', '/admin'], ['Team', '/admin/team'], ['Beds', '/admin/beds'], ['Operation theatre', '/admin/ot'], ['Blood bank', '/admin/blood-bank'], ['Ambulance', '/admin/ambulance'], ['Billing', '/admin/billing'], ['Settings', '/admin/settings']],
  STAFF: [['Queue', '/staff'], ['Emergency', '/staff/emergency'], ['Ambulance', '/staff/ambulance'], ['Blood bank', '/staff/blood-bank'], ['Admissions', '/staff/admissions'], ['Lab', '/staff/lab']] }
export default function DashboardLayout({ role }: { role: Role }) {
  const { user, logout } = useCure()
  const go = useNavigate()
  if (!user) return <Navigate to="/auth" replace />
  if (user.role !== role) return <Navigate to={home[user.role]} replace />
  return <div className="min-h-screen md:flex">
    <aside className="flex flex-wrap items-center justify-between gap-6 border-slate-200 bg-white p-4 md:w-60 md:flex-col md:items-start md:justify-start md:border-r">
      <Logo /><div><p className="font-bold">{user.name}</p><p className="text-sm capitalize text-accent">{role.toLowerCase()}</p></div>
      <nav className="order-last flex w-full gap-1 overflow-x-auto md:order-none md:flex-col">{menus[role]?.map(([n, to]) =>
        <NavLink key={to} to={to} end className={({ isActive }) => `whitespace-nowrap rounded-xl px-3 py-2 text-sm font-medium ${isActive ? 'bg-primary/10 font-bold text-ink' : 'hover:bg-ice'}`}>{n}</NavLink>)}</nav>
      <button onClick={() => { logout(); go('/auth') }} className="flex items-center gap-2 text-sm text-slate-600 md:mt-auto"><LogOut size={16} />Sign out</button>
    </aside>
    <main className="min-w-0 flex-1 p-4 pb-24 md:p-8"><Outlet /></main></div>
}
