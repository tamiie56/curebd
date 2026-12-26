import { useEffect, useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { Menu, ChevronDown } from 'lucide-react'
import { home, useCure } from '../context/CureContext'
import { Logo } from '../components/ui'
import ThemeToggle from '../components/ThemeToggle'
import { LangToggle, useLang } from '../lang'
import HelpWidget from '../components/HelpWidget'
const links = [['Home', '/'], ['Doctors', '/doctors'], ['Departments', '/departments'], ['Lab Tests', '/lab-tests'], ['Pharmacy', '/pharmacy'], ['Blood Bank', '/blood-bank'], ['About', '/about']]
export default function PublicLayout() {
  const { user, logout } = useCure()
  const { db } = useCure()
  const [closed, setClosed] = useState('')
  const [strip, setStrip] = useState(() => { try { return !sessionStorage.getItem('curebd-strip-closed') } catch { return true } })
  const closeStrip = () => { setStrip(false); try { sessionStorage.setItem('curebd-strip-closed', '1') } catch { /* storage blocked */ } }
  const { pathname, hash, key } = useLocation()
  const { t } = useLang()
  const [open, setOpen] = useState(false)
  useEffect(() => {
    setOpen(false)
    if (hash) document.querySelector(hash)?.scrollIntoView(); else window.scrollTo(0, 0)
  }, [pathname, hash, key])
  return <div className="site">{strip && <div className="top-strip relative print:hidden"><div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-2 px-4 py-1.5 text-sm"><span>National emergency: <b>999</b></span><span>Dhanmondi, Dhaka</span></div><button onClick={closeStrip} aria-label="Close this bar" className="absolute right-3 top-1/2 -translate-y-1/2 px-2 text-xl leading-none">×</button></div>}{db.noticeBanner.enabled && db.noticeBanner.text && closed !== db.noticeBanner.text && <div role="status" className={`flex justify-center gap-4 px-4 py-2 text-white print:hidden ${{ info: 'bg-ink', warning: 'bg-amber-800', promo: 'bg-green-800' }[db.noticeBanner.type]}`}><span>{db.noticeBanner.text}</span><button aria-label="Dismiss notice" onClick={() => setClosed(db.noticeBanner.text)}>×</button></div>}<header className="print:hidden sticky top-0 z-40 border-b border-slate-200 bg-white">
    <nav className="bg-white mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3"><Logo />
      <div className={`${open ? 'flex' : 'hidden'} absolute inset-x-0 top-full flex-col gap-4 bg-white p-4 text-sm font-medium lg:static lg:flex lg:flex-row lg:items-center lg:bg-transparent lg:p-0`}>
        {links.map(([n, to]) => <Link key={n} to={to} className={(to.includes('#') ? pathname + hash === to : pathname === to && !hash) ? 'font-bold text-primary' : 'hover:text-primary'}>{t(n)}</Link>)}</div>
      <div className="flex items-center gap-4 text-sm font-bold lg:gap-6"><LangToggle /><ThemeToggle />
        {user ? <details key={pathname} className="relative"><summary className="flex cursor-pointer list-none items-center gap-1"><span className="hidden sm:inline">{user.name.split(' ')[0]}</span><span className="sm:hidden">{user.name[0]}</span><ChevronDown size={14} /></summary>
          <div className="panel absolute right-0 mt-2 w-40 space-y-3 !p-4 shadow-lg"><Link className="block" to={home[user.role]}>My panel</Link><button className="text-red-600" onClick={logout}>Sign out</button></div></details>
          : <Link to="/auth">{t('Sign In')}</Link>}
        <Link to="/book-appointment" className="btn !px-4">{t('Book')}<span className="hidden sm:inline">&nbsp;{t('Appointment')}</span></Link>
        <button className="lg:hidden" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}><Menu /></button>
      </div></nav></header>{pathname !== '/' && <p className="crumb mx-auto max-w-6xl px-4 pt-4 text-sm text-slate-500 print:hidden"><Link to="/">Home</Link> / {links.find(l => pathname.startsWith(l[1]) && l[1] !== '/')?.[0] ?? 'Appointment'}</p>}<Outlet />{(pathname === '/' || pathname === '/pharmacy') && <HelpWidget />}</div>
}
