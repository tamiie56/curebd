import QrBadge from './QrBadge'
import { useState } from 'react'
import { useCure, uid } from '../context/CureContext'
import { printCard, today } from '../utils'
import { QuickForm, opts, type Field } from './office'
import type { Certificate } from '../types'
const forms: Record<Certificate['type'], [string, Field[]]> = {
  Birth: [
    'Birth Certificate',
    [
      ['child', 'Child name'],
      ['sex', 'Sex', opts('Female', 'Male', 'Other')],
      ['born', 'Date and time of birth', 'datetime-local'],
      ['weight', 'Weight (kg)'],
      ['mother', 'Mother'],
      ['father', 'Father'],
      ['address', 'Address'],
      ['doctor', 'Attending doctor']
    ]
  ],
  Death: [
    'Death Certificate',
    [
      ['name', 'Name of deceased'],
      ['age', 'Age', 'number'],
      ['died', 'Date and time of death', 'datetime-local'],
      ['cause', 'Cause of death'],
      ['kin', 'Next of kin'],
      ['doctor', 'Attending doctor']
    ]
  ],
  Fitness: [
    'Medical Certificate',
    [
      ['name', 'Patient'],
      ['kind', 'Certificate for', opts('Sick leave', 'Fitness to resume')],
      ['diagnosis', 'Diagnosis'],
      ['from', 'From', 'date'],
      ['to', 'To', 'date']
    ]
  ],
  Discharge: [
    'Discharge Summary',
    [
      ['name', 'Patient'],
      ['diagnosis', 'Diagnosis'],
      ['treatment', 'Treatment given'],
      ['medications', 'Medications on discharge'],
      ['followUp', 'Follow-up date', 'date']
    ]
  ]
}
export default function Certificates({ types }: { types: Certificate['type'][] }) {
  const { db, user, update } = useCure()
  const [type, setType] = useState(types[0])
  const [title, fields] = forms[type]
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 print:hidden">
        {types.map(t => (
          <button
            key={t}
            aria-pressed={t === type}
            onClick={() => setType(t)}
            className={`rounded-full border px-4 py-2 text-sm font-bold ${t === type ? 'bg-primary text-white' : ''}`}
          >
            {forms[t][0]}
          </button>
        ))}
      </div>
      <QuickForm
        key={type}
        fields={fields}
        action="Issue certificate"
        onSave={data => {
          if (data.to && data.to < data.from) return alert('The end date is before the start date.')
          update(
            d => ({
              certificates: [
                {
                  id: `${type.slice(0, 2).toUpperCase()}-${uid().slice(-6).toUpperCase()}`,
                  type,
                  at: today(),
                  by: user!.name,
                  data
                },
                ...d.certificates
              ]
            }),
            `${forms[type][0]} issued`
          )
        }}
      />
      {db.certificates
        .filter(c => c.type === type)
        .map(c => (
          <article key={c.id} className="panel space-y-2">
            <h2 className="text-center text-xl font-extrabold">CureBD Hospital, {title}</h2>
            <p className="text-sm">
              No. {c.id}, issued {c.at}
            </p>
            <dl>
              {fields.map(([k, label]) => (
                <div key={k} className="flex gap-3 border-t py-1 text-sm">
                  <dt className="w-44 shrink-0 text-slate-500">{label}</dt>
                  <dd>{c.data[k]?.replace('T', ' ')}</dd>
                </div>
              ))}
            </dl>
            <div className="flex items-end justify-between gap-3">
              <QrBadge text={`CureBD ${c.type} certificate ${c.id} | ${c.at}`} />
              <p className="border-t pt-1 text-right text-sm">
                {c.by}, authorised signature
                {db.doctors
                  .filter(x => x.name === c.by || x.name === c.data.doctor)
                  .map(x => (
                    <span key={x.id} className="block">
                      {x.name}, BMDC Reg. No. {x.bmdcNo ?? '-'}
                    </span>
                  ))}
              </p>
            </div>
            <button className="text-sm font-bold text-primary print:hidden" onClick={printCard}>
              Print
            </button>
          </article>
        ))}
    </div>
  )
}
