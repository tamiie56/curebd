import { Navigate, Outlet, useNavigate } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import { home, useCure } from '../context/CureContext'
import { Logo } from '../components/ui'
import type { Role } from '../types'
export default function DashboardLayout({ role }: { role: Role }) {
  const { user, logout } = useCure()
  const go = useNavigate()
  if (!user) return <Navigate to="/auth" replace />
  if (user.role !== role) return <Navigate to={home[user.role]} replace />
  return <div className="min-h-screen md:flex">
    <aside className="flex items-center justify-between gap-6 border-slate-200 bg-white p-4 md:w-60 md:flex-col md:items-start md:justify-start md:border-r">
      <Logo /><div><p className="font-bold">{user.name}</p><p className="text-sm capitalize text-accent">{role.toLowerCase()}</p></div>
      <button onClick={() => { logout(); go('/auth') }} className="flex items-center gap-2 text-sm text-slate-600 md:mt-auto"><LogOut size={16} />Sign out</button>
    </aside>
    <main className="min-w-0 flex-1 p-4 pb-24 md:p-8"><Outlet /></main></div>
}
