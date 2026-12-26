import { useState } from 'react'
export default function PrescriptionPicker({
  value,
  onChange
}: {
  value: string
  onChange: (v: string) => void
}) {
  const [error, setError] = useState('')
  const pick = (file?: File) => {
    if (!file) return
    if (!file.type.startsWith('image/') || file.size > 5e6) return setError('Choose an image under 5 MB.')
    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        const k = Math.min(1, 900 / Math.max(img.width, img.height))
        const canvas = document.createElement('canvas')
        canvas.width = img.width * k
        canvas.height = img.height * k
        canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height)
        onChange(canvas.toDataURL('image/jpeg', 0.7))
        setError('')
      }
      img.onerror = () => setError('This image could not be read. Try a JPG or PNG.')
      img.src = String(reader.result)
    }
    reader.readAsDataURL(file)
  }
  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium">
        Prescription image
        <input
          type="file"
          accept="image/*"
          className="field mt-1"
          onChange={e => pick(e.target.files?.[0])}
        />
      </label>
      {value && <img src={value} alt="Prescription preview" className="max-h-40 rounded-lg border" />}
      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  )
}
