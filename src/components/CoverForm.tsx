import { type FormEvent } from 'react'
import { useCure } from '../context/CureContext'
import type { Cover } from '../types'

const PARTNERS = [
  'MetLife Bangladesh',
  'Green Delta Insurance',
  'Pragati Insurance',
  'Grameenphone (corporate)',
  'BRAC (corporate)',
  'Square Group (corporate)'
]

/** Tags a patient, or one admission, with an insurer or corporate partner. */
export default function CoverForm() {
  const { db, update } = useCure()
  const name = (id: string) => db.patients.find(p => p.id === id)?.name ?? '-'
  const active = db.admissions.filter(a => !a.discharged)
  const set = (target: string, cover?: Cover) => {
    const [kind, id] = target.split(':')
    update(
      d =>
        kind === 'a'
          ? { admissions: d.admissions.map(a => (a.id === id ? { ...a, cover } : a)) }
          : { patients: d.patients.map(p => (p.id === id ? { ...p, cover } : p)) },
      cover ? `Cover added: ${cover.partner}` : 'Cover removed'
    )
  }
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>
    set(f.target, { partner: f.partner.trim(), policyId: f.policyId.trim(), discount: +f.discount })
    e.currentTarget.reset()
  }
  const tagged = [
    ...db.patients.filter(p => p.cover).map(p => ({ key: `p:${p.id}`, label: name(p.id), c: p.cover! })),
    ...active
      .filter(a => a.cover)
      .map(a => ({ key: `a:${a.id}`, label: `${name(a.patientId)}, ${a.unit}`, c: a.cover! }))
  ]
  return (
    <section className="panel space-y-3 print:hidden">
      <h2 className="font-bold">Insurance and corporate cover</h2>
      <form onSubmit={submit} className="grid gap-2 sm:grid-cols-5">
        <select required name="target" aria-label="Patient or admission" className="field">
          <option value="">Patient or admission</option>
          {db.patients.map(p => (
            <option key={p.id} value={`p:${p.id}`}>
              {p.name}
            </option>
          ))}
          {active.map(a => (
            <option key={a.id} value={`a:${a.id}`}>
              Admission: {name(a.patientId)}, {a.unit}
            </option>
          ))}
        </select>
        <input
          required
          name="partner"
          list="partners"
          aria-label="Partner"
          placeholder="Insurer or company"
          className="field"
        />
        <datalist id="partners">
          {PARTNERS.map(p => (
            <option key={p} value={p} />
          ))}
        </datalist>
        <input required name="policyId" aria-label="Policy ID" placeholder="Policy ID" className="field" />
        <input
          required
          name="discount"
          type="number"
          min={1}
          max={100}
          aria-label="Discount percent"
          placeholder="Discount %"
          className="field"
        />
        <button className="btn">Save cover</button>
      </form>
      {tagged.map(t => (
        <p key={t.key} className="flex flex-wrap justify-between gap-2 border-t pt-2 text-sm">
          <span>
            <b>{t.label}</b>: {t.c.partner}, policy {t.c.policyId}, {t.c.discount}%
          </span>
          <button className="text-red-600" onClick={() => set(t.key)}>
            Remove
          </button>
        </p>
      ))}
    </section>
  )
}
