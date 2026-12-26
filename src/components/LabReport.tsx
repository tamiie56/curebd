import QrBadge from './QrBadge'
import { useCure } from '../context/CureContext'
import { printCard } from '../utils'
import type { LabTest } from '../types'
// name, unit, low, high (demo adult ranges)
type Row = [string, string, number?, number?]
export const templates: Record<string, Row[]> = {
  CBC: [
    ['Haemoglobin', 'g/dL', 12, 17],
    ['WBC', '/µL', 4000, 11000],
    ['Platelets', '/µL', 150000, 450000],
    ['ESR', 'mm/hr', 0, 20]
  ],
  'Blood sugar': [
    ['Fasting', 'mmol/L', 3.9, 5.5],
    ['2 hours after meal', 'mmol/L', 3.9, 7.8]
  ],
  'Lipid profile': [
    ['Total cholesterol', 'mg/dL', 0, 200],
    ['HDL', 'mg/dL', 40, 80],
    ['LDL', 'mg/dL', 0, 130],
    ['Triglycerides', 'mg/dL', 0, 150]
  ],
  'Urine R/E': [
    ['pH', '', 4.5, 8],
    ['Specific gravity', '', 1.005, 1.03],
    ['Pus cells', '/HPF', 0, 5],
    ['Protein', ''],
    ['Sugar', '']
  ]
}
export const rowsFor = (test: string): Row[] => templates[test] ?? [['Findings', '']]
export const flag = (v: string, low?: number, high?: number) =>
  low === undefined || !v || isNaN(+v) ? '' : +v < low ? 'Low' : +v > high! ? 'High' : ''
export default function LabReport({ test: t }: { test: LabTest }) {
  const { db } = useCure()
  return (
    <article className="panel space-y-2 text-sm">
      <p className="font-bold">CureBD lab report: {t.test}</p>
      <p>
        Patient: {db.patients.find(p => p.id === t.patientId)?.name}
        {t.sample && `, sample ${t.sample}`}
      </p>
      <table className="w-full text-left">
        <thead>
          <tr>
            <th>Parameter</th>
            <th>Result</th>
            <th>Normal range</th>
          </tr>
        </thead>
        <tbody>
          {rowsFor(t.test).map(([n, unit, low, high]) => {
            const v = t.values?.[n] ?? '',
              f = flag(v, low, high)
            return (
              <tr key={n} className="border-t">
                <td className="py-1">{n}</td>
                <td className={f ? 'font-bold text-red-600' : ''}>
                  {v} {unit} {f}
                </td>
                <td>{low === undefined ? '-' : `${low} to ${high}`}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <div className="flex items-end justify-between gap-3 pt-6">
        <QrBadge text={`CureBD lab report ${t.id} | ${t.test} | ${t.sample ?? ''}`} />
        <p className="border-t pt-1 text-right">
          {t.signedBy}
          <br />
          Pathologist signature
        </p>
      </div>
      <button className="font-bold text-primary print:hidden" onClick={printCard}>
        Print report
      </button>
    </article>
  )
}
