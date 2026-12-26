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
const legal = [
  ['Privacy Policy', '/privacy-policy'],
  ['Terms & Condition', '/terms']
] as const
const copyright = `© ${new Date().getFullYear()} CureBD`
const credit = (
  <a
    href="https://regantoitsolution.com/"
    target="_blank"
    rel="noopener noreferrer"
    className="font-bold text-white underline underline-offset-4 hover:text-primary"
  >
    Reganto IT Solution
  </a>
)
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
      <div className="mx-auto mt-8 max-w-6xl px-4">
        {/* phones and tablets: same two columns as the links above */}
        <div className="grid grid-cols-2 gap-x-4 lg:hidden">
          <div className="space-y-2">
            <p className="font-bold text-white">Legal</p>
            {legal.map(([name, to]) => (
              <Link key={to} to={to} className="block hover:text-primary">
                {name}
              </Link>
            ))}
          </div>
          <div className="space-y-2">
            <p className="font-bold text-white">Developed by</p>
            <p>{credit}</p>
          </div>
          <p className="col-span-2 mt-8 border-t border-white/10 pt-5 text-center text-slate-400">
            {copyright}
          </p>
        </div>
        <div className="hidden items-center justify-between border-t border-white/10 pt-6 lg:flex">
          <nav aria-label="Legal" className="flex gap-x-3">
            {legal.map(([name, to], i) => (
              <span key={to} className="flex gap-x-3">
                {i > 0 && <span aria-hidden>/</span>}
                <Link to={to} className="hover:text-primary">
                  {name}
                </Link>
              </span>
            ))}
          </nav>
          <p>{copyright}</p>
          <p>System Design &amp; Developed By : {credit}</p>
        </div>
      </div>
    </footer>
  )
}
