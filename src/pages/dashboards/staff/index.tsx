import { type FormEvent } from 'react'
import { useLocation } from 'react-router-dom'
import { useCure } from '../../../context/CureContext'
import { tk } from '../../../components/ui'
import BloodDesk from '../../../components/BloodDesk'
import AmbulanceDispatch from '../../../components/AmbulanceDispatch'
import Emergency from './Emergency'
import { formData } from '../../../utils'
/** Emergency, ambulance, blood bank and lab. Front desk, billing and housekeeping have their own panels. */
export default function Staff() {
  const { db, update, bill } = useCure()
  const page = useLocation().pathname.split('/')[2]
  const patient = (id: string) => db.patients.find(p => p.id === id)?.name ?? '-'
  const report = (e: FormEvent<HTMLFormElement>, id: string) => {
    const { result } = formData(e)
    update(d => {
      const t = d.labTests.find(x => x.id === id)!
      return {
        labTests: d.labTests.map(x => (x.id === id ? { ...x, result, status: 'Ready' as const } : x)),
        invoices: bill(d, t.patientId, `Lab: ${t.test}`, t.price)
      }
    }, 'Lab report ready')
  }
  if (page === 'ambulance') return <AmbulanceDispatch />
  if (page === 'blood-bank') return <BloodDesk />
  if (page === 'lab')
    return (
      <div className="space-y-3">
        <h1 className="text-2xl font-extrabold">Diagnostic lab queue</h1>
        {db.labTests.map(t => (
          <div key={t.id} className="panel">
            <p>
              <b>{t.test}</b>, {patient(t.patientId)}, {tk(t.price)}, {t.status}
              {t.home && `. Home collection: ${t.home}`}
            </p>
            {t.status === 'Ready' ? (
              <p className="text-sm">{t.result ?? 'No result text recorded.'}</p>
            ) : (
              <form onSubmit={e => report(e, t.id)} className="mt-2 flex gap-2">
                <input
                  required
                  name="result"
                  aria-label="Result"
                  placeholder="Enter test result"
                  className="field"
                />
                <button className="btn whitespace-nowrap">Report Ready</button>
              </form>
            )}
          </div>
        ))}
      </div>
    )
  return <Emergency />
}
