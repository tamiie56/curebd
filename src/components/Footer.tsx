import { Link } from 'react-router-dom'
const cols = [
  [
    'Care',
    [
      ['Find doctors', '/doctors'],
      ['Departments', '/departments'],
      ['Lab tests', '/lab-tests']
    ]
  ],
  [
    'Services',
    [
      ['Book appointment', '/book-appointment'],
      ['Pharmacy', '/pharmacy'],
      ['Blood bank', '/blood-bank'],
      ['About', '/about']
    ]
  ],
  [
    'More',
    [
      ['Branches', '/branches'],
      ['Surgery packages', '/surgery'],
      ['Specialized centres', '/centers'],
      ['Careers', '/careers'],
      ['Health news', '/news']
    ]
  ]
] as const
export default function Footer() {
  return (
    <footer className="print:hidden bg-ink pb-24 pt-12 min-[1500px]:pb-6 text-sm text-slate-300">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-x-4 gap-y-8 px-4 md:grid-cols-5 md:gap-8">
        <div className="col-span-2 md:col-span-1">
          <p className="text-xl font-extrabold text-white">CureBD</p>
          <p className="mt-2">Healthcare for every family in Bangladesh.</p>
        </div>
        {cols.map(([h, ls]) => (
          <div key={h} className="space-y-2">
            <p className="font-bold text-white">{h}</p>
            {ls.map(([n, to]) => (
              <Link key={n} to={to} className="block hover:text-primary">
                {n}
              </Link>
            ))}
          </div>
        ))}
        <div className="space-y-2">
          <p className="font-bold text-white">Contact</p>
          <p>Dhanmondi, Dhaka</p>
          <p>National emergency: 999</p>
          <Link to="/auth" className="block text-xs text-slate-500 hover:text-white">
            Staff/Doctor Portal
          </Link>
        </div>
      </div>
      <div className="mx-auto mt-10 max-w-6xl px-4">
        <div className="flex flex-col gap-5 border-t border-white/10 pt-6 lg:flex-row lg:items-center lg:justify-between">
          <nav aria-label="Legal" className="flex flex-wrap gap-x-6 gap-y-2">
            <Link to="/privacy-policy" className="hover:text-primary">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-primary">
              Terms &amp; Condition
            </Link>
          </nav>
          <p className="order-last text-xs text-slate-400 lg:order-none lg:text-sm">
            &copy; {new Date().getFullYear()} CureBD
          </p>
          <p className="rounded-xl bg-white/5 px-4 py-3 lg:bg-transparent lg:p-0">
            <span className="block text-xs text-slate-400 lg:inline lg:text-sm lg:text-slate-300">
              System Design &amp; Developed By :{' '}
            </span>
            <a
              href="https://regantoitsolution.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-white underline underline-offset-4 hover:text-primary"
            >
              Reganto IT Solution
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}
