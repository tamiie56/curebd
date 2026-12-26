import { useCure } from '../../../context/CureContext'
import { QuickForm, opts } from '../../../components/office'
import { printCard } from '../../../utils'
import { entry } from '../ops/entry'
export default function CrossMatch() {
  const { db, user, update } = useCure()
  const donor = (id: string) => db.donors.find(x => x.id === id)
  return (
    <div className="mt-6 space-y-3">
      <h2 className="text-xl font-extrabold">Donor cross-match log</h2>
      <QuickForm
        action="Log result"
        fields={[
          ['donorId', 'Donor', db.donors.map(x => [x.id, `${x.name}, ${x.group}`])],
          ['patient', 'Patient'],
          ['result', 'Result', opts('Compatible', 'Incompatible', 'Pending')]
        ]}
        onSave={v =>
          update(d => ({ matches: [entry(v.donorId, user!.name, v), ...d.matches] }), 'Cross-match logged')
        }
      />
      {db.matches.map(m => (
        <p key={m.id} className="panel text-sm">
          {m.at}: {donor(m.ref)?.name} with {m.data.patient}, <b>{m.data.result}</b> ({m.by})
        </p>
      ))}
      <h2 className="text-xl font-extrabold">Donor appreciation certificates</h2>
      {db.donors
        .filter(x => x.lastDonation)
        .map(x => (
          <article key={x.id} className="panel text-center">
            <p className="text-lg font-extrabold">CureBD Blood Bank, Certificate of Appreciation</p>
            <p className="my-3">
              Presented to <b>{x.name}</b> for donating {x.group} blood on {x.lastDonation}. Your gift can
              save a life.
            </p>
            <p className="ml-auto w-fit border-t text-sm">Authorised signature</p>
            <button className="text-sm font-bold text-primary print:hidden" onClick={printCard}>
              Print
            </button>
          </article>
        ))}
    </div>
  )
}
