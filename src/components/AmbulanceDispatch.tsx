import { useState, type FormEvent } from 'react'
import { useCure } from '../context/CureContext'
import type { Ambulance, AmbulanceType, Vehicle } from '../types'

export const AMBULANCE_TYPES: AmbulanceType[] = ['ICU Ambulance', 'AC', 'Non-AC', 'Freezer Van']
const tone = {
  AVAILABLE: 'bg-green-100 text-green-900',
  ON_TRIP: 'bg-sky-100 text-sky-900',
  MAINTENANCE: 'bg-amber-100 text-amber-900'
}
const words = (s: string) => s.replace('_', ' ').toLowerCase()

/** Live dispatch queue and fleet, shared by the admin and staff panels. */
export default function AmbulanceDispatch() {
  const { db, update, dispatch, completeTrip } = useCure()
  const [choice, setChoice] = useState<Record<string, string>>({})
  const free = db.vehicles.filter(v => v.status === 'AVAILABLE')
  const vehicle = (id?: string) => db.vehicles.find(v => v.id === id)
  const waiting = db.ambulance.filter(a => a.status === 'REQUESTED').reverse() // oldest call first
  const onTrip = db.ambulance.filter(a => a.status === 'DISPATCHED')
  const done = db.ambulance.filter(a => a.status === 'COMPLETED')
  const call = (a: Ambulance) => (
    <>
      <p>
        <b>{a.caller}</b>,{' '}
        <a className="text-primary" href={`tel:${a.phone}`}>
          {a.phone}
        </a>
      </p>
      <p>{a.pickup}</p>
      <p className="text-slate-500">
        {a.want ? `Asked for ${a.want}` : 'Any vehicle'}
        {a.at && `, called ${new Date(a.at).toLocaleString('en-GB')}`}
      </p>
    </>
  )
  const addVehicle = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>
    update(
      d => ({
        vehicles: [
          ...d.vehicles,
          {
            id: `v${Date.now()}`,
            plate: f.plate,
            type: f.type as AmbulanceType,
            driver: f.driver,
            phone: f.phone,
            status: 'AVAILABLE'
          }
        ]
      }),
      `Vehicle ${f.plate} added`
    )
    e.currentTarget.reset()
  }
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold">Ambulance dispatch</h1>
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <section className="panel">
          <h2 className="font-bold">Waiting for a driver ({waiting.length})</h2>
          {!waiting.length && <p className="py-2 text-sm text-slate-500">No calls are waiting.</p>}
          {waiting.map(a => {
            // the requested vehicle type is listed first
            const options = [...free].sort((x, y) => Number(y.type === a.want) - Number(x.type === a.want))
            const id = free.some(v => v.id === choice[a.id]) ? choice[a.id] : ''
            return (
              <div
                key={a.id}
                className="mt-3 space-y-2 rounded-xl border border-slate-200 bg-white p-3 text-sm"
              >
                {call(a)}
                <div className="flex flex-wrap gap-2">
                  <select
                    aria-label={`Driver for ${a.caller}`}
                    className="field min-w-0 flex-1"
                    value={id}
                    onChange={e => setChoice({ ...choice, [a.id]: e.target.value })}
                  >
                    <option value="">
                      {free.length ? 'Choose driver and vehicle' : 'No vehicle is available'}
                    </option>
                    {options.map(v => (
                      <option key={v.id} value={v.id}>
                        {v.driver}, {v.type}
                      </option>
                    ))}
                  </select>
                  <button
                    className="btn disabled:opacity-40"
                    disabled={!id}
                    onClick={() => dispatch(a.id, id)}
                  >
                    Dispatch
                  </button>
                </div>
              </div>
            )
          })}
        </section>
        <section className="panel">
          <h2 className="font-bold">On the road ({onTrip.length})</h2>
          {!onTrip.length && <p className="py-2 text-sm text-slate-500">No active trips.</p>}
          {onTrip.map(a => {
            const v = vehicle(a.vehicleId)
            return (
              <div
                key={a.id}
                className="mt-3 space-y-2 rounded-xl border border-slate-200 bg-white p-3 text-sm"
              >
                {call(a)}
                {v && (
                  <p>
                    Driver <b>{v.driver}</b>,{' '}
                    <a className="text-primary" href={`tel:${v.phone}`}>
                      {v.phone}
                    </a>
                    , {v.type}
                  </p>
                )}
                <button className="btn" onClick={() => completeTrip(a.id)}>
                  Mark trip completed
                </button>
              </div>
            )
          })}
        </section>
      </div>
      <section className="panel">
        <h2 className="font-bold">Fleet</h2>
        <ul className="divide-y">
          {db.vehicles.map(v => (
            <li key={v.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
              <span>
                <b>{v.type}</b>, {v.plate}
                <br />
                {v.driver},{' '}
                <a className="text-primary" href={`tel:${v.phone}`}>
                  {v.phone}
                </a>
              </span>
              <span className="flex items-center gap-3">
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${tone[v.status]}`}>
                  {v.status}
                </span>
                {v.status !== 'ON_TRIP' && (
                  <button
                    className="text-primary"
                    onClick={() => {
                      const status: Vehicle['status'] = v.status === 'AVAILABLE' ? 'MAINTENANCE' : 'AVAILABLE'
                      update(
                        d => ({ vehicles: d.vehicles.map(x => (x.id === v.id ? { ...x, status } : x)) }),
                        `${v.plate} set to ${words(status)}`
                      )
                    }}
                  >
                    {v.status === 'AVAILABLE' ? 'Send to maintenance' : 'Mark available'}
                  </button>
                )}
              </span>
            </li>
          ))}
        </ul>
        <form onSubmit={addVehicle} className="mt-3 grid gap-2 border-t pt-3 sm:grid-cols-5">
          <select name="type" aria-label="Vehicle type" className="field">
            {AMBULANCE_TYPES.map(t => (
              <option key={t}>{t}</option>
            ))}
          </select>
          <input
            required
            name="plate"
            aria-label="Number plate"
            placeholder="Number plate"
            className="field"
          />
          <input
            required
            name="driver"
            aria-label="Driver name"
            placeholder="Driver name"
            className="field"
          />
          <input
            required
            name="phone"
            type="tel"
            pattern="01[3-9][0-9]{8}|01[3-9][0-9]{2}-[0-9]{6}"
            aria-label="Driver phone"
            placeholder="01XXXXXXXXX"
            className="field"
          />
          <button className="btn">Add vehicle</button>
        </form>
      </section>
      <section className="panel">
        <h2 className="font-bold">Completed trips ({done.length})</h2>
        {done.map(a => (
          <p key={a.id} className="border-t py-2 text-sm">
            {a.caller}, {a.pickup}
            {vehicle(a.vehicleId) && `, driver ${vehicle(a.vehicleId)!.driver}`}
          </p>
        ))}
      </section>
    </div>
  )
}
