import { useState, type ChangeEvent } from 'react'
// The person's own photo, kept in this browser. A drawn placeholder shows until one is chosen.
export function useAvatar(userId: string) {
  const key = `curebd-avatar-${userId}`
  const read = () => {
    try {
      return localStorage.getItem(key)
    } catch {
      return null
    }
  }
  const [saved, setSaved] = useState<{ key: string; url: string } | null>(null)
  const src = (saved?.key === key ? saved.url : read()) ?? '/avatar.svg'
  const upload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const img = new Image()
    img.onload = () => {
      const c = document.createElement('canvas')
      c.width = c.height = 160
      const s = Math.min(img.width, img.height)
      c.getContext('2d')!.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 160, 160)
      const url = c.toDataURL('image/jpeg', 0.85)
      try {
        localStorage.setItem(key, url)
      } catch {
        /* storage full */
      }
      setSaved({ key, url })
      URL.revokeObjectURL(img.src)
    }
    img.src = URL.createObjectURL(file)
  }
  return { src, upload }
}
