import HeroPanel from '../../components/HeroPanel'
import HeroText from '../../components/HeroText'
import { branchIdsFor } from '../../data/hospital'
import { useLang } from '../../lang'
import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { HeartPulse, Brain, Baby, Bone, Flower2, Smile, FlaskConical, Siren, Search } from 'lucide-react'
import { useCure } from '../../context/CureContext'
import { nextSlot } from '../../utils'
import { tk } from '../../components/ui'
import AmbulanceModal from '../../components/AmbulanceModal'
import FeedbackBox from '../../components/FeedbackBox'

const departments = [
  ['Cardiology', HeartPulse, 'Heart and blood pressure'],
  ['Neurology', Brain, 'Brain and nerves'],
  ['Pediatrics', Baby, 'Child health'],
  ['Orthopedics', Bone, 'Bones and joints'],
  ['Gynecology', Flower2, 'Women’s health'],
  ['Dental', Smile, 'Teeth and gums'],
  ['Pathology Lab', FlaskConical, 'Blood and urine tests'],
  ['Emergency ICU', Siren, 'Open 24 hours'],
  ['Medicine', HeartPulse, 'Fever, diabetes, general illness'],
  ['Dermatology', Smile, 'Skin and hair'],
  ['ENT', Baby, 'Ear, nose and throat'],
  ['Eye Care', Brain, 'Vision and eye disease']
] as const
const packages = [
  ['Basic health check', 'CBC, blood sugar, urine', 1200],
  ['Heart care', 'Lipid profile, ECG, troponin', 3200],
  ['Diabetes care', 'HbA1c, fasting sugar, creatinine', 1800]
] as const
const pic = (id: string, w = 800) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`
const deptPhotos = [
  '1758691462123-8a17ae95d203',
  '1758691462667-f2fb90a067ff',
  '1758691462878-6edc3d3da1be',
  '1758691462413-b07dee2933fe',
  '1758691462651-611d730c5272',
  '1758691463582-11aea602cd4a',
  '1758691461990-03b49d969495',
  '1581056771107-24ca5f033842'
]
export default function Home({ page }: { page?: 'departments' | 'doctors' | 'about' }) {
  const { db, user, requestTest } = useCure()
  const { t } = useLang()
  const go = useNavigate()
  const [spec, setSpec] = useState(useSearchParams()[0].get('dept') ?? 'All')
  const [q, setQ] = useState('')
  const [br, setBr] = useState('')
  const [nm, setNm] = useState('')
  const [sos, setSos] = useState(false)
  const [asked, setAsked] = useState('')
  const has = (s: string) => s.toLowerCase().includes(q.trim().toLowerCase())
  const results = q.trim()
    ? [
        ...db.doctors
          .filter(d => has(d.name + ' ' + d.specialty))
          .map(d => [d.name, d.specialty, `/book-appointment?doctor=${d.id}`]),
        ...db.medicines
          .filter(m => has(m.name + ' ' + m.generic))
          .map(m => [m.name, m.generic, `/pharmacy?q=${encodeURIComponent(m.name)}`])
      ].slice(0, 6)
    : []
  const openDept = (d: string) => {
    if (d === 'Emergency ICU') return setSos(true)
    if (d === 'Pathology Lab') return go('/lab-tests')
    go(`/doctors?dept=${encodeURIComponent(d)}`)
  }
  const h2 = 'text-3xl font-semibold md:text-4xl'
  const wrap = 'mx-auto w-full max-w-6xl px-4'
  const week = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  const tasks = [
    ['Find a doctor', 'Specialists, chamber days and fees', '/doctors'],
    ['Book appointment', 'Choose a time and get your token', '/book-appointment'],
    ['Lab tests', 'Request tests and health packages', '/lab-tests'],
    ['Pharmacy', 'Order medicine to your door', '/pharmacy']
  ] as const
  const sections = {
    departments: (
      <section id="departments" className="py-20">
        <div className={`${wrap} reveal`}>
          <h2 className={`${h2} mb-8`}>{t('Departments and services')}</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {departments.map(([n, , text], i) => (
              <button
                key={n}
                onClick={() => openDept(n)}
                className="panel lift overflow-hidden !p-0 text-left"
              >
                <img
                  src={pic(deptPhotos[i % deptPhotos.length])}
                  alt=""
                  loading="lazy"
                  className="h-48 w-full object-cover"
                />
                <span className="block p-5">
                  <b className="block text-xl">{n}</b>
                  <span className="text-slate-600">{text}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>
    ),
    doctors: (
      <section id="doctors" className="bg-white py-20">
        <div className={`${wrap} reveal`}>
          <h2 className={`${h2} mb-6`}>{t('Featured doctors')}</h2>
          <div className="panel mb-4 grid gap-4 !p-5 md:grid-cols-[1.4fr_1fr_1fr_auto] md:items-end">
            <label className="text-sm font-semibold">
              Doctor name
              <input
                className="field"
                placeholder="Type a name"
                value={nm}
                onChange={e => setNm(e.target.value)}
              />
            </label>
            <label className="text-sm font-semibold">
              Department
              <select className="field" value={spec} onChange={e => setSpec(e.target.value)}>
                {['All', ...new Set(db.doctors.map(d => d.specialty))].map(s => (
                  <option key={s} value={s}>
                    {s === 'All' ? 'All departments' : s}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm font-semibold">
              Branch
              <select className="field" value={br} onChange={e => setBr(e.target.value)}>
                <option value="">All branches</option>
                {db.branches.map(b => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </label>
            <button
              className="btn !py-3"
              disabled={spec === 'All' && !br && !nm}
              onClick={() => {
                setSpec('All')
                setBr('')
                setNm('')
              }}
            >
              Clear filters
            </button>
          </div>
          <p role="status" className="mb-4 text-sm text-slate-600">
            {
              db.doctors.filter(
                (d, i) =>
                  (spec === 'All' || d.specialty === spec) &&
                  (!br || branchIdsFor(d, i).includes(br)) &&
                  d.name.toLowerCase().includes(nm.trim().toLowerCase())
              ).length
            }{' '}
            doctors found
          </p>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {db.doctors
              .filter(
                (d, i) =>
                  (spec === 'All' || d.specialty === spec) &&
                  (!br || branchIdsFor(d, i).includes(br)) &&
                  d.name.toLowerCase().includes(nm.trim().toLowerCase())
              )
              .map(d => (
                <article key={d.id} className="panel lift flex flex-col !p-0">
                  {d.photo && (
                    <img src={d.photo} alt={d.name} className="h-52 w-full object-cover object-top" />
                  )}
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="text-lg font-bold">{d.name}</h3>
                    <p className="font-semibold text-primary">{d.specialty}</p>
                    <p className="text-sm text-slate-600">{d.degree}</p>
                    <p className="mt-3 text-sm text-slate-600">
                      {d.chamber}
                      <br />
                      {d.days.map(x => week[x]).join(', ')}
                    </p>
                    <p className="mt-2 text-sm">
                      Next: <b>{nextSlot(d, db.appointments)}</b>
                    </p>
                    <div className="mt-auto flex items-center justify-between gap-2 border-t border-slate-200 pt-4">
                      <b>{tk(d.fee)}</b>
                      <Link to={`/book-appointment?doctor=${d.id}`} className="btn">
                        {t('Book Now')}
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
          </div>
        </div>
      </section>
    ),
    about: (
      <section id="about" className="bg-white py-20">
        <div className={`${wrap} reveal grid items-center gap-12 lg:grid-cols-2`}>
          <div className="grid grid-cols-2 gap-4">
            {['1758691462863-9e1b8a863140', '1581056771107-24ca5f033842'].map(id => (
              <img
                key={id}
                src={pic(id)}
                alt=""
                loading="lazy"
                className="h-80 w-full rounded-xl object-cover"
              />
            ))}
          </div>
          <div>
            <h2 className={`${h2} mb-5`}>About CureBD</h2>
            <p className="text-lg leading-relaxed text-slate-600">
              CureBD brings doctor visits, lab tests, admission and medicine into one record, so patients and
              hospital staff see the same information.
            </p>
          </div>
        </div>
      </section>
    )
  }
  if (page)
    return (
      <>
        <main className="min-h-[60vh] [&>section]:pt-6">{sections[page]}</main>
        {sos && <AmbulanceModal onClose={() => setSos(false)} />}
      </>
    )
  return (
    <>
      <main>
        <section className="hero relative flex items-center text-white">
          <video
            className="absolute inset-0 h-full w-full object-cover"
            autoPlay
            muted
            loop
            playsInline
            aria-hidden
            poster="https://assets.mixkit.co/videos/5630/5630-thumb-720-0.jpg"
            src="https://assets.mixkit.co/videos/5630/5630-720.mp4"
          />
          <div className="absolute inset-0 bg-[#0a2540]/75" />
          <div
            className={`${wrap} rise relative z-10 grid items-center gap-10 pb-16 pt-28 xl:grid-cols-[1fr_25rem]`}
          >
            <div>
              <HeroText />
              <div className="relative mt-8 max-w-2xl text-ink">
                {' '}
                <input
                  className="field !py-4 !pl-5 shadow-xl"
                  aria-label="Search"
                  placeholder={t('Search doctor, specialty or medicine')}
                  value={q}
                  onChange={e => setQ(e.target.value)}
                />
                {q.trim() && (
                  <ul className="panel absolute inset-x-0 z-30 mt-2 !p-2 shadow-xl">
                    {results.map(([n, s, to]) => (
                      <li key={to}>
                        <Link to={to} className="flex justify-between p-2 hover:bg-ice">
                          <b>{n}</b>
                          <span className="text-slate-500">{s}</span>
                        </Link>
                      </li>
                    ))}
                    {!results.length && (
                      <li className="p-2">Nothing matched. Try a specialty or generic name.</li>
                    )}
                  </ul>
                )}
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/book-appointment" className="btn !px-6 !py-3">
                  {t('Book a Doctor')}
                </Link>
                <button onClick={() => setSos(true)} className="btn !bg-red-700 !px-6 !py-3">
                  Emergency Ambulance
                </button>
              </div>
              <dl className="mt-10 flex max-w-2xl flex-wrap gap-x-10 gap-y-4 border-t border-white/20 pt-6">
                {(
                  [
                    [db.doctors.length, 'Doctors'],
                    [new Set(db.doctors.map(d => d.specialty)).size, 'Specialties'],
                    [db.branches.length, 'Branches'],
                    ['24/7', 'Emergency']
                  ] as const
                ).map(([value, label]) => (
                  <div key={label} className="flex flex-col-reverse">
                    <dt className="text-sm text-white/75">{label}</dt>
                    <dd className="text-3xl font-bold">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <HeroPanel />
          </div>
        </section>

        <nav aria-label="Quick access" className={`${wrap} mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4`}>
          {tasks.map(([n, text, to], i) => (
            <Link key={n} to={to} className="panel lift flex min-h-[9rem] overflow-hidden !p-0">
              <img
                src={pic(
                  [
                    '1758691463582-11aea602cd4a',
                    '1758691462878-6edc3d3da1be',
                    '1758691462667-f2fb90a067ff',
                    '1505751172876-fa1923c5c528'
                  ][i],
                  400
                )}
                alt=""
                className="w-32 shrink-0 object-cover"
              />
              <span className="flex flex-col justify-center gap-1 p-4">
                <b className="text-lg">{n}</b>
                <span className="text-sm text-slate-600">{text}</span>
                <span className="mt-1 text-sm font-bold text-primary">Open →</span>
              </span>
            </Link>
          ))}
        </nav>

        {sections.departments}

        {sections.doctors}

        <section id="lab" className="py-20">
          <div className={`${wrap} reveal`}>
            <h2 className={`${h2} mb-8`}>{t('Lab test packages')}</h2>
            <div className="grid gap-5 md:grid-cols-3">
              {packages.map(([n, text, p], i) => (
                <div key={n} className="panel lift flex flex-col overflow-hidden !p-7">
                  <img
                    src={pic(
                      [
                        '1532938911079-1b06ac7ceec7',
                        '1505751172876-fa1923c5c528',
                        '1758691462123-8a17ae95d203'
                      ][i % 3]
                    )}
                    alt=""
                    loading="lazy"
                    className="-mx-7 -mt-7 mb-5 h-44 w-[calc(100%+3.5rem)] max-w-none object-cover"
                  />
                  <h3 className="text-xl font-bold">{n}</h3>
                  <p className="mt-1 text-slate-600">{text}</p>
                  <p className="my-6 text-3xl font-semibold">{tk(p)}</p>
                  <button
                    className="btn mt-auto !py-3"
                    disabled={asked === n}
                    onClick={() => {
                      if (user?.role !== 'PATIENT') return go('/auth')
                      requestTest(n, p)
                      setAsked(n)
                    }}
                  >
                    {asked === n ? 'Requested' : 'Request test'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>

        {sections.about}

        <section className="bg-[#0a2540] py-12 text-white">
          <div className={`${wrap} flex flex-wrap items-center justify-between gap-6`}>
            <div>
              <h2 className="text-2xl font-semibold">National emergency: 999</h2>
              <p className="text-white/80">Dhanmondi, Dhaka</p>
            </div>
            <button onClick={() => setSos(true)} className="btn !bg-red-700 !px-6 !py-3">
              Emergency Ambulance
            </button>
          </div>
        </section>
      </main>
      <FeedbackBox />
      {sos && <AmbulanceModal onClose={() => setSos(false)} />}
    </>
  )
}
