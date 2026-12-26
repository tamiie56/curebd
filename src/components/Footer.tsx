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
    <footer className="print:hidden bg-ink pb-24 pt-12 text-sm text-slate-300">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 md:grid-cols-5">
        <div>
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
    </footer>
  )
}
