import { useCure } from '../context/CureContext'

/** Surgeries on a patient's record. `clinical` also shows the pre-op details. */
export default function SurgeryHistory({
  patientId,
  clinical = false
}: {
  patientId?: string
  clinical?: boolean
}) {
  const { db } = useCure()
  const list = db.surgeries.filter(s => s.patientId === patientId)
  return (
    <section className="panel text-sm">
      <h2 className="text-base font-bold">Surgeries</h2>
      {!list.length && <p>No surgeries recorded.</p>}
      {list.map(s => (
        <div key={s.id} className="border-t py-2">
          <p>
            <b>{s.procedure}</b>, {s.date} at {s.time}, {s.status.replace('_', ' ').toLowerCase()}
          </p>
          <p>Surgeon: {db.doctors.find(d => d.id === s.surgeonId)?.name ?? '-'}</p>
          {clinical && (
            <p>
              Pre-op checklist: {s.checklist.join(', ') || 'not started'}
              {s.preOpNote && `. Note: ${s.preOpNote}`}
            </p>
          )}
          {s.postOpNote && <p>Post-op note: {s.postOpNote}</p>}
        </div>
      ))}
    </section>
  )
}
