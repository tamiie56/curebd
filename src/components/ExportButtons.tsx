import { useCure } from '../context/CureContext'
import { datasets, download, toCsv } from '../export'
import { today } from '../utils'

export default function ExportButtons({ set }: { set: keyof ReturnType<typeof datasets> }) {
  const { db } = useCure()
  const save = (ext: 'csv' | 'json') => {
    const rows = datasets(db)[set]
    download(
      `curebd-${set}-${today()}.${ext}`,
      ext === 'csv' ? toCsv(rows) : JSON.stringify(rows, null, 2),
      ext === 'csv' ? 'text/csv;charset=utf-8' : 'application/json'
    )
  }
  return (
    <span className="inline-flex flex-wrap items-center gap-2 text-sm print:hidden">
      <span className="capitalize">{set}</span>
      {(['csv', 'json'] as const).map(e => (
        <button key={e} className="rounded-full border px-3 py-1 font-bold" onClick={() => save(e)}>
          {e.toUpperCase()}
        </button>
      ))}
    </span>
  )
}
