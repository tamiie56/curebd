import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCure } from '../../context/CureContext'
import { tk } from '../../components/ui'
import Footer from '../../components/Footer'

const HOME_FEE = 300
// name, price, details, can be collected at home
const groups: [string, [string, number, string, boolean][]][] = [
  [
    'Pathology',
    [
      ['HbA1c', 900, '3 month sugar average', true],
      ['TSH', 800, 'Thyroid function', true],
      ['Creatinine', 400, 'Kidney function', true],
      ['SGPT', 450, 'Liver function', true],
      ['Dengue NS1', 500, 'Early dengue test', true],
      ['CBC', 500, 'Complete blood count', true],
      ['Blood sugar', 200, 'Fasting and after meal', true],
      ['Urine R/E', 300, 'Routine examination', true],
      ['Lipid profile', 1200, 'Cholesterol and triglycerides', true]
    ]
  ],
  [
    'Imaging and cardiac',
    [
      ['Ultrasonogram', 1500, 'Whole abdomen', false],
      ['Echocardiogram', 2500, 'Heart ultrasound', false],
      ['X-Ray', 600, 'One view', false],
      ['ECG', 400, '12 lead', false],
      ['CT Scan', 5000, 'One region, without contrast', false],
      ['MRI', 7000, 'One region, without contrast', false],
      ['USG', 1500, 'Whole abdomen', false]
    ]
  ],
  [
    'Packages',
    [
      ['Full Body Checkup', 4500, 'CBC, sugar, lipid, liver, kidney, urine, ECG, chest X-Ray', false],
      ['Executive Health', 7500, 'Full body tests, thyroid, HbA1c, USG', false],
      ['Cardiac Package', 3800, 'Lipid profile, ECG, troponin, echocardiogram', false],
      ['Maternity Package', 3500, 'CBC, blood group, sugar, TSH, urine, USG', false]
    ]
  ]
]

export default function LabTests() {
  const { db, user, update, bill } = useCure()
  const go = useNavigate()
  const [picked, setPicked] = useState<string[]>([])
  const [home, setHome] = useState(false)
  const [done, setDone] = useState(false)
  const items = groups.flatMap(g => g[1]).filter(t => picked.includes(t[0]))
  const canHome = items.length > 0 && items.every(t => t[3])
  const atHome = home && canHome
  const total = items.reduce((s, t) => s + t[1], 0) + (atHome ? HOME_FEE : 0)
  const book = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (user?.role !== 'PATIENT') return go('/auth')
    const f = new FormData(e.currentTarget)
    const address = atHome ? `${f.get('address')} on ${f.get('date')}` : undefined
    update(
      d => ({
        labTests: [
          ...d.labTests,
          ...items.map(([test, price], i) => ({
            id: `l${Date.now()}-${i}`,
            patientId: user.id,
            test,
            price,
            status: 'Pending' as const,
            home: address
          }))
        ],
        invoices: atHome ? bill(d, user.id, 'Lab: home sample collection', HOME_FEE) : d.invoices
      }),
      'Lab tests booked'
    )
    setPicked([])
    setHome(false)
    setDone(true)
  }
  return (
    <>
      <main className="mx-auto max-w-6xl px-4 py-10">
        <h1 className="mb-6 text-3xl font-extrabold">Lab tests and health check-ups</h1>
        <div className="grid items-start gap-5 lg:grid-cols-[1fr_20rem]">
          <div className="space-y-5">
            {groups.map(([title, list]) => (
              <section key={title} className="panel">
                <h2 className="font-bold">{title}</h2>
                {list.map(([n, p, text, h]) => (
                  <label key={n} className="flex cursor-pointer items-center gap-3 border-t py-3">
                    <input
                      type="checkbox"
                      checked={picked.includes(n)}
                      onChange={() => {
                        setDone(false)
                        setPicked(picked.includes(n) ? picked.filter(x => x !== n) : [...picked, n])
                      }}
                    />
                    <span className="flex-1">
                      <b>{n}</b>
                      <br />
                      <span className="text-sm text-slate-500">
                        {text}
                        {h && '. Home collection available'}
                      </span>
                    </span>
                    <b>{tk(p)}</b>
                  </label>
                ))}
              </section>
            ))}
          </div>
          <form onSubmit={book} className="panel space-y-3 lg:sticky lg:top-20">
            <h2 className="font-bold">Your booking ({items.length})</h2>
            <label className="flex gap-2 text-sm">
              <input
                type="checkbox"
                disabled={!canHome}
                checked={atHome}
                onChange={e => setHome(e.target.checked)}
              />
              Home sample collection (+{tk(HOME_FEE)})
            </label>
            {items.length > 0 && !canHome && (
              <p className="text-xs text-slate-500">Imaging, ECG and packages need a hospital visit.</p>
            )}
            {atHome && (
              <>
                <input
                  required
                  name="address"
                  aria-label="Address"
                  placeholder="Collection address"
                  className="field"
                />
                <input
                  required
                  name="date"
                  type="date"
                  aria-label="Collection date"
                  min={new Date().toLocaleDateString('en-CA')}
                  className="field"
                />
              </>
            )}
            <p className="flex justify-between text-lg font-extrabold">
              <span>Total</span>
              <span>{tk(total)}</span>
            </p>
            <button className="btn w-full disabled:opacity-40" disabled={!items.length}>
              {user?.role === 'PATIENT' ? 'Book tests' : 'Sign in to book'}
            </button>
            {done && (
              <p role="status" className="text-sm font-bold text-green-800">
                Booked. {db.labTests.some(t => t.patientId === user?.id) && 'Reports appear in your records.'}
              </p>
            )}
          </form>
        </div>
      </main>
      <Footer />
    </>
  )
}
