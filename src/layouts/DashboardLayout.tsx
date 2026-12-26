import { Link, Navigate, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Suspense, useEffect, useState } from 'react'
import {
  Activity,
  Ambulance,
  ArrowLeftRight,
  Award,
  Banknote,
  BedDouble,
  Building2,
  Calculator,
  CalendarDays,
  ChartColumn,
  Circle,
  CircleCheck,
  ClipboardList,
  Clock,
  Droplet,
  FileText,
  FlaskConical,
  IdCard,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  PiggyBank,
  ReceiptText,
  Scissors,
  Search,
  Settings,
  Shirt,
  ShoppingBag,
  ShoppingCart,
  Siren,
  Smartphone,
  Trash2,
  Truck,
  Undo2,
  UserPlus,
  UserRound,
  Users,
  Utensils,
  Wallet,
  Wrench
} from 'lucide-react'
import CommandPalette from '../components/CommandPalette'
import ThemeToggle from '../components/ThemeToggle'
import { home, roleLabel, useCure } from '../context/CureContext'
import { Logo } from '../components/ui'
import NotificationBell from '../components/NotificationBell'
import { LangToggle, useLang } from '../lang'
import type { Role } from '../types'
const menus: Partial<Record<Role, [string, string][]>> = {
  DOCTOR: [
    ['Queue', '/doctor'],
    ['Schedule', '/doctor/schedule'],
    ['My duty', '/doctor/duty'],
    ['Diet orders', '/doctor/diet'],
    ['Round notes', '/doctor/rounds'],
    ['Certificates', '/doctor/certificates']
  ],
  NURSE: [
    ['Patients', '/nurse'],
    ['Handover', '/nurse/handover'],
    ['I/O and transfer', '/nurse/care'],
    ['Report fault', '/nurse/fault'],
    ['My duty', '/nurse/duty']
  ],
  PHARMACIST: [
    ['Dashboard', '/pharmacy-admin'],
    ['Inventory', '/pharmacy-admin/inventory'],
    ['Orders', '/pharmacy-admin/orders'],
    ['POS', '/pharmacy-admin/pos'],
    ['Returns', '/pharmacy-admin/returns'],
    ['My duty', '/pharmacy-admin/duty']
  ],
  PATIENT: [
    ['Overview', '/patient'],
    ['Appointments', '/patient/appointments'],
    ['Records', '/patient/records'],
    ['Orders', '/patient/orders'],
    ['Profile', '/patient/profile']
  ],
  ADMIN: [
    ['Dashboard', '/admin'],
    ['Team', '/admin/team'],
    ['HR and payroll', '/admin/hr'],
    ['Beds', '/admin/beds'],
    ['Transfers', '/admin/transfers'],
    ['Operation theatre', '/admin/ot'],
    ['Blood bank', '/admin/blood-bank'],
    ['Ambulance', '/admin/ambulance'],
    ['Billing', '/admin/billing'],
    ['Approvals', '/admin/approvals'],
    ['Suppliers', '/admin/suppliers'],
    ['Equipment', '/admin/assets'],
    ['Certificates', '/admin/records'],
    ['Payouts', '/admin/payouts'],
    ['Feedback', '/admin/feedback'],
    ['SMS log', '/admin/sms'],
    ['Settings', '/admin/settings']
  ],
  STAFF: [
    ['Emergency', '/staff'],
    ['Ambulance', '/staff/ambulance'],
    ['Blood bank', '/staff/blood-bank'],
    ['Lab', '/staff/lab'],
    ['Report fault', '/staff/fault'],
    ['My duty', '/staff/duty']
  ],
  RECEPTIONIST: [
    ['Front desk', '/receptionist'],
    ['Registration', '/receptionist/patients'],
    ['Inquiry', '/receptionist/inquiry'],
    ['Passes', '/receptionist/passes'],
    ['Admissions', '/receptionist/admissions'],
    ['My duty', '/receptionist/duty']
  ],
  ACCOUNTANT: [
    ['Billing counter', '/accounts'],
    ['Deposits', '/accounts/deposits'],
    ['Dues', '/accounts/dues'],
    ['Discharge clearance', '/accounts/clearance'],
    ['Discounts and refunds', '/accounts/approvals'],
    ['Cash register', '/accounts/register'],
    ['Expenses', '/accounts/expenses'],
    ['Profit and loss', '/accounts/profit-loss'],
    ['My duty', '/accounts/duty']
  ],
  LAB_TECH: [['Lab queue', '/lab-tech']],
  RADIOLOGY: [['Imaging queue', '/radiology']],
  DELIVERY: [['My tasks', '/delivery']],
  DIETARY: [['Meals', '/dietary']],
  DRIVER: [['My trips', '/driver']],
  SECURITY: [['Gate desk', '/security']],
  HOUSEKEEPING: [
    ['Bed turnaround', '/housekeeping'],
    ['Laundry', '/housekeeping/laundry'],
    ['Waste log', '/housekeeping/waste'],
    ['Transport', '/housekeeping/transport'],
    ['Report fault', '/housekeeping/fault'],
    ['My duty', '/housekeeping/duty']
  ]
}
const icons: Record<string, typeof Circle> = {
  Dashboard: LayoutDashboard,
  Overview: LayoutDashboard,
  Team: Users,
  'HR and payroll': Wallet,
  Beds: BedDouble,
  Admissions: BedDouble,
  'Bed turnaround': BedDouble,
  Transfers: ArrowLeftRight,
  Transport: ArrowLeftRight,
  'I/O and transfer': ArrowLeftRight,
  'Operation theatre': Scissors,
  'Blood bank': Droplet,
  Ambulance: Ambulance,
  'My trips': Ambulance,
  Billing: ReceiptText,
  'Billing counter': ReceiptText,
  Approvals: CircleCheck,
  'Discounts and refunds': CircleCheck,
  'Discharge clearance': CircleCheck,
  Suppliers: Truck,
  'My tasks': Truck,
  Equipment: Wrench,
  'Report fault': Wrench,
  Certificates: Award,
  Payouts: Banknote,
  Deposits: Banknote,
  Dues: Banknote,
  Feedback: MessageSquare,
  'SMS log': Smartphone,
  Settings: Settings,
  Schedule: CalendarDays,
  Appointments: CalendarDays,
  'My duty': Clock,
  'Diet orders': Utensils,
  Meals: Utensils,
  Queue: ListChecks,
  'Lab queue': FlaskConical,
  Lab: FlaskConical,
  'Imaging queue': Activity,
  'Round notes': ClipboardList,
  Handover: ClipboardList,
  Records: FileText,
  Patients: UserRound,
  Profile: UserRound,
  Inventory: Package,
  Orders: ShoppingBag,
  POS: ShoppingCart,
  Returns: Undo2,
  Emergency: Siren,
  'Front desk': Building2,
  'Gate desk': Building2,
  Registration: UserPlus,
  Inquiry: Search,
  Passes: IdCard,
  'Cash register': Calculator,
  Expenses: PiggyBank,
  'Profit and loss': ChartColumn,
  Laundry: Shirt,
  'Waste log': Trash2
}
export default function DashboardLayout({ role }: { role: Role }) {
  const { user, logout } = useCure()
  const go = useNavigate()
  const { pathname } = useLocation()
  const { t } = useLang()
  const [drawer, setDrawer] = useState(false)
  useEffect(() => setDrawer(false), [pathname])
  if (!user) return <Navigate to="/auth" replace />
  if (user.role !== role) return <Navigate to={home[user.role]} replace />
  const link = ([n, to]: [string, string]) => {
    const Icon = icons[n] ?? Circle
    return (
      <NavLink key={to} to={to} end className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`}>
        <Icon size={16} className="shrink-0" />
        {role === 'PATIENT' ? t(n) : n}
      </NavLink>
    )
  }
  const items = menus[role] ?? []
  const page = items.find(i => i[1] === pathname)?.[0] ?? items[0]?.[0] ?? 'Dashboard'
  return (
    <div className="admin min-h-screen">
      <header className="top-bar sticky top-0 z-30 flex h-14 items-center gap-2 px-3 print:hidden">
        <button
          className="rounded-lg p-1.5 md:hidden"
          aria-label="Open menu"
          aria-expanded={drawer}
          onClick={() => setDrawer(!drawer)}
        >
          <Menu size={18} />
        </button>
        <div className="top-brand hidden shrink-0 sm:block md:w-56">
          <Logo />
        </div>
        <nav aria-label="Breadcrumb" className="hidden shrink-0 items-center gap-2 pl-2 text-sm lg:flex">
          <Link to={home[role]} className="text-slate-500">
            Main Menu
          </Link>
          <span aria-hidden className="text-slate-500">
            &gt;
          </span>
          <b aria-current="page">{role === 'PATIENT' ? t(page) : page}</b>
        </nav>
        <div className="top-search flex min-w-0 flex-1 justify-center">
          <CommandPalette key={user.id} pages={items} />
        </div>
        <div className="top-actions flex shrink-0 items-center gap-1.5">
          {role === 'PATIENT' && <LangToggle />}
          <ThemeToggle />
          <NotificationBell key={`bell-${user.id}`} />
          <div className="user-chip flex items-center gap-2">
            <span className="avatar">{user.name.charAt(0)}</span>
            <span className="hidden leading-tight lg:block">
              <b className="block">{user.name}</b>
              <small>{roleLabel[role]}</small>
            </span>
          </div>
        </div>
      </header>
      <div className="md:flex">
        {drawer && (
          <div className="fixed inset-0 top-14 z-20 bg-black/40 md:hidden" onClick={() => setDrawer(false)} />
        )}
        <aside
          className={`side-bar fixed bottom-0 left-0 top-14 z-20 flex w-60 shrink-0 flex-col overflow-y-auto p-3 transition-all md:visible md:sticky md:h-[calc(100vh-3.5rem)] md:translate-x-0 print:hidden ${drawer ? '' : 'invisible -translate-x-full'}`}
        >
          <nav className="flex flex-col gap-1.5">{items.filter(i => i[0] !== 'Settings').map(link)}</nav>
          <div className="mt-auto flex flex-col gap-1.5 pt-6">
            {items.filter(i => i[0] === 'Settings').map(link)}
            <button
              onClick={() => {
                logout()
                go('/auth')
              }}
              className="side-link"
            >
              <LogOut size={16} />
              Sign out
            </button>
          </div>
        </aside>
        <main className="min-w-0 flex-1 p-4 pb-24 md:p-6">
          <Suspense fallback={<p role="status">Loading...</p>}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  )
}
