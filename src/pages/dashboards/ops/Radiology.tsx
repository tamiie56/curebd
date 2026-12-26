import { useState, type ChangeEvent } from 'react'
import { useCure } from '../../../context/CureContext'
import { formData } from '../../../utils'
import { isImaging } from './shared'
/** Shrinks a picked image so that it fits in browser storage. */
const shrink = (file: File) =>
  new Promise<string>((done, fail) => {
    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        const k = Math.min(1, 700 / Math.max(img.width, img.height)),
          c = document.createElement('canvas')
        c.width = img.width * k
        c.height = img.height * k
        c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
        done(c.toDataURL('image/jpeg', 0.7))
      }
      img.onerror = fail
      img.src = reader.result as string
    }
    reader.onerror = fail
    reader.readAsDataURL(file)
  })
export default function Radiology() {
  const { db, publishReport } = useCure()
  const [shots, setShots] = useState<Record<string, string[]>>({})
  const pick = async (id: string, e: ChangeEvent<HTMLInputElement>) => {
    const images = await Promise.all([...(e.target.files ?? [])].slice(0, 3).map(shrink))
    setShots(s => ({ ...s, [id]: images }))
  }
  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-extrabold">Imaging queue</h1>
      {db.labTests
        .filter(t => isImaging(t.test))
        .map(t => (
          <div key={t.id} className="panel space-y-2">
            <p>
              <b>{t.test}</b>, {db.patients.find(p => p.id === t.patientId)?.name}, {t.status}
            </p>
            <div className="flex flex-wrap gap-2">
              {(t.images ?? shots[t.id])?.map((src, i) => (
                <img key={i} src={src} alt={`${t.test} scan ${i + 1}`} className="h-32 rounded-lg" />
              ))}
            </div>
            {t.status === 'Ready' ? (
              <p className="text-sm">{t.result}</p>
            ) : (
              <form
                className="space-y-2"
                onSubmit={e => {
                  const f = formData(e)
                  publishReport(t.id, {
                    images: shots[t.id],
                    result: `Findings: ${f.findings}. Impression: ${f.impression}`
                  })
                }}
              >
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  aria-label="Scan images"
                  onChange={e => pick(t.id, e)}
                />
                <textarea
                  required
                  name="findings"
                  placeholder="Findings"
                  aria-label="Findings"
                  className="field"
                />
                <textarea
                  required
                  name="impression"
                  placeholder="Radiologist impression"
                  aria-label="Impression"
                  className="field"
                />
                <button className="btn">Attach to health record</button>
              </form>
            )}
          </div>
        ))}
    </div>
  )
}
