import { useState, type ChangeEvent } from 'react'
import { useCure, KEY } from '../context/CureContext'
import { seed } from '../data/seed'
import { download } from '../export'
import { today } from '../utils'
import ExportButtons from './ExportButtons'

export default function Backup() {
  const { db } = useCure()
  const [error, setError] = useState('')
  const restore = async (e: ChangeEvent<HTMLInputElement>) => {
    const input = e.target,
      file = input.files?.[0]
    if (!file) return
    try {
      const data = JSON.parse(await file.text())
      const lists = Object.entries(seed)
        .filter(([, v]) => Array.isArray(v))
        .map(([k]) => k)
      const valid =
        ['users', 'patients', 'doctors', 'medicines', 'appointments', 'invoices'].every(k =>
          Array.isArray(data?.[k])
        ) &&
        lists.every(
          k => data[k] === undefined || (Array.isArray(data[k]) && data[k].every((x: unknown) => x !== null))
        ) &&
        data.users.some((u: { role?: string }) => u.role === 'ADMIN')
      if (!valid) throw new Error()
      if (confirm('Replace all current data with this backup?')) {
        localStorage.setItem(KEY, JSON.stringify({ ...data, sessionId: db.sessionId }))
        location.reload()
      }
    } catch {
      setError('This file is not a CureBD backup, or it is too large to store. Nothing was changed.')
    }
    input.value = ''
  }
  return (
    <section className="panel space-y-3">
      <h2 className="font-bold">Backup and restore</h2>
      <p className="text-sm">
        The backup holds everything, including demo passwords and patient details. Keep the file private.
      </p>
      <button
        className="btn"
        onClick={() => download(`curebd-backup-${today()}.json`, JSON.stringify(db), 'application/json')}
      >
        Download backup
      </button>
      <label className="block text-sm font-bold">
        Restore from a backup file
        <input type="file" accept="application/json,.json" onChange={restore} className="field font-normal" />
      </label>
      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
      <h2 className="font-bold">Export</h2>
      <div className="flex flex-col items-start gap-2">
        {(['patients', 'inventory', 'appointments', 'financial'] as const).map(s => (
          <ExportButtons key={s} set={s} />
        ))}
      </div>
    </section>
  )
}
