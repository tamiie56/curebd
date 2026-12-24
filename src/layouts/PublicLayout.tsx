import { Link, NavLink, Outlet } from 'react-router-dom'
import { ShoppingCart } from 'lucide-react'
import { home, useCure } from '../context/CureContext'
import { Logo } from '../components/ui'
export default function PublicLayout() {
  const { user, db } = useCure()
  return <><header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
    <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3"><Logo />
      <div className="flex items-center gap-4 text-sm font-medium">
        <NavLink to="/pharmacy" className="flex items-center gap-1"><ShoppingCart size={18} />Pharmacy ({db.cart.reduce((s, c) => s + c.qty, 0)})</NavLink>
        <Link className="btn" to={user ? home[user.role] : '/auth'}>{user ? 'My panel' : 'Sign in'}</Link>
      </div></nav></header><Outlet /></>
}
