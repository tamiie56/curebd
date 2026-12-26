import Footer from '../components/Footer'
import { Suspense } from 'react'
import { useAvatar } from '../components/Avatar'
import { useEffect, useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { Menu } from 'lucide-react'
import { home, useCure } from '../context/CureContext'
import { Logo } from '../components/ui'
import ThemeToggle from '../components/ThemeToggle'
import { LangToggle, useLang } from '../lang'
import HelpWidget from '../components/HelpWidget'
const links = [
  ['Home', '/'],
  ['Doctors', '/doctors'],
  ['Departments', '/departments'],
  ['Lab Tests', '/lab-tests'],
  ['Pharmacy', '/pharmacy'],
  ['Blood Bank', '/blood-bank'],
  ['Surgery Packages', '/surgery']
]
const more = [
  ['About', '/about'],
  ['Specialized centres', '/centers'],
  ['Branches', '/branches'],
  ['Health news', '/news'],
  ['Careers', '/careers']
]
export default function PublicLayout() {
  const { user, logout } = useCure()
  const { db } = useCure()
  const avatar = useAvatar(db.sessionId ?? 'guest')
  const [closed, setClosed] = useState('')
  const [strip, setStrip] = useState(() => {
    try {
      return !sessionStorage.getItem('curebd-strip-closed')
    } catch {
      return true
    }
  })
  const closeStrip = () => {
    setStrip(false)
    try {
      sessionStorage.setItem('curebd-strip-closed', '1')
    } catch {
      /* storage blocked */
    }
  }
  const { pathname, hash, key } = useLocation()
  const { t } = useLang()
  const [open, setOpen] = useState(false)
  useEffect(() => {
    setOpen(false)
    if (hash) document.querySelector(hash)?.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [pathname, hash, key])
  return (
    <div className={pathname === '/' ? 'site' : 'site plain'}>
      {strip && (
        <div className="top-strip relative print:hidden">
          <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-2 py-1.5 pl-4 pr-12 text-sm sm:px-4">
            <span>
              National emergency: <b>999</b>
            </span>
            <span>Dhanmondi, Dhaka</span>
          </div>
          <button
            onClick={closeStrip}
            aria-label="Close this bar"
            className="absolute right-3 top-1/2 -translate-y-1/2 px-2 text-xl leading-none"
          >
            ×
          </button>
        </div>
      )}
      {db.noticeBanner.enabled && db.noticeBanner.text && closed !== db.noticeBanner.text && (
        <div
          role="status"
          className={`flex justify-center gap-4 px-4 py-2 text-white print:hidden ${{ info: 'bg-ink', warning: 'bg-amber-800', promo: 'bg-green-800' }[db.noticeBanner.type]}`}
        >
          <span>{db.noticeBanner.text}</span>
          <button aria-label="Dismiss notice" onClick={() => setClosed(db.noticeBanner.text)}>
            ×
          </button>
        </div>
      )}
      <header className="print:hidden sticky top-0 z-40 border-b border-slate-200 bg-white">
        <nav className="bg-white mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <Logo />
          <div
            className={`${open ? 'flex' : 'hidden'} absolute inset-x-0 top-full flex-col gap-4 bg-white p-4 text-sm font-medium xl:static xl:flex xl:flex-row xl:items-center xl:bg-transparent xl:p-0`}
          >
            {links.map(([n, to]) => (
              <Link
                key={n}
                to={to}
                className={
                  (to.includes('#') ? pathname + hash === to : pathname === to && !hash)
                    ? 'font-bold text-primary'
                    : 'hover:text-primary'
                }
              >
                {t(n)}
              </Link>
            ))}
            <details
              key={pathname}
              className="relative"
              onMouseEnter={e => {
                if (matchMedia('(hover: hover)').matches) e.currentTarget.open = true
              }}
              onMouseLeave={e => {
                if (matchMedia('(hover: hover)').matches) e.currentTarget.open = false
              }}
            >
              <summary
                onClick={e => {
                  if (e.detail > 0 && matchMedia('(hover: hover)').matches) e.preventDefault()
                }}
                className={`cursor-pointer list-none whitespace-nowrap ${more.some(m => m[1] === pathname) ? 'font-bold text-primary' : 'hover:text-primary'}`}
              >
                More
              </summary>
              <div className="more-menu panel z-50 mt-3 flex flex-col !p-2 xl:absolute xl:right-0 xl:w-56 xl:shadow-xl">
                {more.map(([n, to]) => (
                  <Link
                    key={to}
                    to={to}
                    className={`px-3 py-2.5 ${pathname === to ? 'font-bold text-primary' : 'hover:text-primary'}`}
                  >
                    {n}
                  </Link>
                ))}
              </div>
            </details>
            <div className="flex items-center justify-between border-t border-slate-200 pt-3 sm:hidden">
              <LangToggle />
              <ThemeToggle />
            </div>
            <Link to="/book-appointment" className="btn text-center sm:hidden">
              {t('Book Appointment')}
            </Link>
            {!user && (
              <Link to="/auth" className="sm:hidden">
                {t('Sign In')}
              </Link>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-2 text-sm font-bold sm:gap-4 xl:gap-6">
            <div className="hidden sm:contents">
              <LangToggle />
              <ThemeToggle />
            </div>
            {user ? (
              <details key={pathname} className="relative">
                <summary
                  aria-label={`Profile of ${user.name}`}
                  title={user.name}
                  className="block h-10 w-10 cursor-pointer sm:h-11 sm:w-11 list-none overflow-hidden border-2 border-slate-200"
                  style={{ borderRadius: '50%' }}
                >
                  <img src={avatar.src} alt="" className="h-full w-full object-cover" />
                </summary>
                <div className="panel absolute right-0 mt-2 w-40 space-y-3 !p-4 shadow-lg">
                  <label className="block cursor-pointer">
                    Change photo
                    <input type="file" accept="image/*" className="sr-only" onChange={avatar.upload} />
                  </label>
                  <Link className="block" to={home[user.role]}>
                    My panel
                  </Link>
                  <button className="text-red-600" onClick={logout}>
                    Sign out
                  </button>
                </div>
              </details>
            ) : (
              <Link to="/auth" className="hidden sm:block">
                {t('Sign In')}
              </Link>
            )}
            <Link to="/book-appointment" className="btn hidden !px-4 sm:block">
              {t('Book')}
              <span className="hidden sm:inline">
                &nbsp;
                {t('Appointment')}
              </span>
            </Link>
            <button
              className="grid h-10 w-10 place-items-center !rounded-full bg-ice xl:hidden"
              aria-label="Menu"
              aria-expanded={open}
              onClick={() => setOpen(!open)}
            >
              <Menu />
            </button>
          </div>
        </nav>
      </header>
      <Suspense
        fallback={
          <p role="status" className="p-6">
            Loading...
          </p>
        }
      >
        <Outlet />
      </Suspense>
      <Footer />
      {(pathname === '/' || pathname === '/pharmacy') && <HelpWidget />}
    </div>
  )
}
