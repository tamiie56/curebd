import { useState } from 'react'
import { useCure } from '../../../context/CureContext'
import { QuickForm } from '../../../components/office'
import { entry } from './entry'
const steps = ['ACCEPT', 'EN_ROUTE', 'PATIENT_PICKED', 'ARRIVED_HOSPITAL']
export default function Driver() {
  const { db, user, update, completeTrip } = useCure()
  const [van, setVan] = useState(db.vehicles[0]?.id ?? '')
  const trips = db.ambulance.filter(a => a.vehicleId === van && a.status === 'DISPATCHED')
  return (
    <div className="mx-auto max-w-md space-y-3">
      <h1 className="text-2xl font-extrabold">My trips</h1>
      <select aria-label="My ambulance" className="field" value={van} onChange={e => setVan(e.target.value)}>
        {db.vehicles.map(v => (
          <option key={v.id} value={v.id}>
            {v.plate}, {v.driver}
          </option>
        ))}
      </select>
      <a href="tel:999" className="btn block !bg-red-600 text-center">
        Emergency call 999
      </a>
      {!trips.length && <p className="panel">No trip assigned to this ambulance.</p>}
      {trips.map(t => {
        const done = steps.indexOf(db.trips[t.id]),
          next = steps[done + 1]
        return (
          <div key={t.id} className="panel space-y-2">
            <p>
              <b>{t.pickup}</b>
              <br />
              {t.caller},{' '}
              <a className="text-primary" href={`tel:${t.phone}`}>
                {t.phone}
              </a>
            </p>
            <p className="text-sm">{db.trips[t.id]?.replace(/_/g, ' ') ?? 'New trip'}</p>
            <button
              className="btn w-full"
              onClick={() => {
                update(d => ({ trips: { ...d.trips, [t.id]: next } }), `Trip ${next}`)
                if (next === 'ARRIVED_HOSPITAL') completeTrip(t.id)
              }}
            >
              {next.replace(/_/g, ' ')}
            </button>
          </div>
        )
      })}
      <h2 className="font-bold">Fuel and odometer log</h2>
      <QuickForm
        action="Save log"
        fields={[
          ['km', 'Odometer (km)', 'number'],
          ['litres', 'Fuel (litres)', 'number']
        ]}
        onSave={v => update(d => ({ fuel: [entry(van, user!.name, v), ...d.fuel] }), 'Fuel logged')}
      />
      {db.fuel
        .filter(f => f.ref === van)
        .map(f => (
          <p key={f.id} className="text-sm">
            {f.at}: {f.data.km} km, {f.data.litres} L
          </p>
        ))}
    </div>
  )
}
