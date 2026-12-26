import CareersAdmin from '../../../features/CareersAdmin'
import { useState } from 'react'
import { useCure } from '../../../context/CureContext'
import { tk } from '../../../components/ui'
import { ATTENDANCE, SHIFTS, employees, onLeave } from '../../../components/hr'
import { addDays, today } from '../../../utils'

export default function HR() {
  const { db, update } = useCure()
  const [tab, setTab] = useState('Attendance')
  const [date, setDate] = useState(today())
  const [month, setMonth] = useState(today().slice(0, 7))
  const team = employees(db)
  const week = Array.from({ length: 7 }, (_, i) => addDays(date, i))
  const count = (id: string, status: string) =>
    Object.entries(db.attendance).filter(
      ([k, v]) => k.startsWith(month) && k.endsWith('|' + id) && v === status
    ).length
  // approved leave is paid; three late days cost one day's pay
  const pay = team.map(e => {
    const absent = count(e.id, 'Absent'),
      late = count(e.id, 'Late'),
      cut = Math.round((e.salary / 30) * (absent + Math.floor(late / 3)))
    return { ...e, absent, late, cut, net: Math.max(0, e.salary - cut) }
  })
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold">HR and payroll</h1>
      <div className="flex flex-wrap gap-2">
        {['Attendance', 'Roster', 'Leave', 'Payroll', 'Careers'].map(t => (
          <button
            key={t}
            aria-pressed={t === tab}
            onClick={() => setTab(t)}
            className={`rounded-full px-4 py-1.5 text-sm ${t === tab ? 'bg-ink text-white' : 'bg-white'}`}
          >
            {t}
          </button>
        ))}
        {(tab === 'Attendance' || tab === 'Roster') && (
          <input
            type="date"
            aria-label="Date"
            className="field !w-44"
            value={date}
            onChange={e => e.target.value && setDate(e.target.value)}
          />
        )}
        {tab === 'Payroll' && (
          <input
            type="month"
            aria-label="Month"
            className="field !w-44"
            value={month}
            onChange={e => e.target.value && setMonth(e.target.value)}
          />
        )}
      </div>
      {tab === 'Careers' && <CareersAdmin />}
      {tab === 'Attendance' && (
        <ul className="panel divide-y">
          {team.map(e => {
            const k = `${date}|${e.id}`
            return (
              <li key={e.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                <span>
                  <b>{e.name}</b>, {e.role.toLowerCase()}
                </span>
                <select
                  aria-label={`Attendance of ${e.name}`}
                  className="field !w-36"
                  value={db.attendance[k] ?? (onLeave(db, e.id, date) ? 'On Leave' : '')}
                  onChange={ev =>
                    update(
                      d => ({ attendance: { ...d.attendance, [k]: ev.target.value } }),
                      `Attendance: ${e.name}`
                    )
                  }
                >
                  <option value="">Not marked</option>
                  {ATTENDANCE.map(s => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </li>
            )
          })}
        </ul>
      )}
      {tab === 'Roster' && (
        <div className="panel overflow-x-auto">
          <table className="w-full whitespace-nowrap text-sm">
            <thead>
              <tr>
                <th className="text-left">Name</th>
                {week.map(d => (
                  <th key={d} className="p-1">
                    {new Date(d + 'T00:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric' })}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {team
                .filter(e => e.role !== 'PHARMACIST')
                .map(e => (
                  <tr key={e.id} className="border-t">
                    <td className="py-2 pr-3 font-bold">{e.name}</td>
                    {week.map(d => {
                      const k = `${d}|${e.id}`
                      return (
                        <td key={d} className="p-1">
                          {onLeave(db, e.id, d) ? (
                            <span className="text-amber-700">Leave</span>
                          ) : (
                            <select
                              aria-label={`Shift of ${e.name} on ${d}`}
                              className="rounded-lg border p-1"
                              value={db.roster[k] ?? 'Off'}
                              onChange={ev =>
                                update(
                                  x => ({ roster: { ...x.roster, [k]: ev.target.value } }),
                                  `Roster: ${e.name}`
                                )
                              }
                            >
                              {SHIFTS.map(s => (
                                <option key={s}>{s}</option>
                              ))}
                            </select>
                          )}
                        </td>
                      )
                    })}
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
      {tab === 'Leave' && (
        <ul className="panel divide-y">
          {!db.leaves.length && <li className="text-sm">No leave requests.</li>}
          {db.leaves.map(l => (
            <li key={l.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
              <span>
                <b>{team.find(e => e.id === l.userId)?.name}</b>, {l.from} to {l.to}: {l.reason}
              </span>
              {l.status === 'Pending' ? (
                <span className="flex gap-3">
                  {(['Approved', 'Rejected'] as const).map(s => (
                    <button
                      key={s}
                      className={s === 'Approved' ? 'btn' : 'text-red-600'}
                      onClick={() =>
                        update(
                          d => ({ leaves: d.leaves.map(x => (x.id === l.id ? { ...x, status: s } : x)) }),
                          `Leave ${s.toLowerCase()}`
                        )
                      }
                    >
                      {s === 'Approved' ? 'Approve' : 'Reject'}
                    </button>
                  ))}
                </span>
              ) : (
                <b>{l.status}</b>
              )}
            </li>
          ))}
        </ul>
      )}
      {tab === 'Payroll' && (
        <>
          <div id="slip" className="panel overflow-x-auto">
            <h2 className="font-bold">CureBD salary sheet, {month}</h2>
            <table className="w-full text-left text-sm">
              <thead>
                <tr>
                  {['Name', 'Basic (৳)', 'Absent', 'Late', 'Deduction', 'Net pay'].map(h => (
                    <th key={h} className="py-2 pr-3">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {pay.map(e => (
                  <tr key={e.id} className="border-t">
                    <td className="py-2 pr-3">{e.name}</td>
                    <td>
                      <input
                        type="number"
                        min={0}
                        aria-label={`Basic salary of ${e.name}`}
                        className="w-24 rounded border px-1"
                        value={e.salary}
                        onChange={ev =>
                          update(
                            d => ({ salaries: { ...d.salaries, [e.id]: +ev.target.value } }),
                            `Salary updated: ${e.name}`
                          )
                        }
                      />
                    </td>
                    <td>{e.absent}</td>
                    <td>{e.late}</td>
                    <td>{tk(e.cut)}</td>
                    <td className="font-bold">{tk(e.net)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-2 text-right font-extrabold">Total {tk(pay.reduce((s, e) => s + e.net, 0))}</p>
          </div>
          <button className="btn" onClick={() => window.print()}>
            Print salary sheet
          </button>
        </>
      )}
    </div>
  )
}
