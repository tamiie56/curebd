import type { FormEvent, ReactNode } from 'react'
export const id = () => Date.now().toString(36)
export const read = (e: FormEvent<HTMLFormElement>) => {
  e.preventDefault()
  const form = e.currentTarget
  const v = Object.fromEntries(new FormData(form)) as Record<string, string>
  form.reset()
  return v
}
export const Page = ({ title, children }: { title: string; children: ReactNode }) => (
  <main className="mx-auto max-w-6xl space-y-6 px-4 py-10">
    <h1 className="text-3xl font-bold">{title}</h1>
    {children}
  </main>
)
export const Field = ({
  name,
  label,
  type = 'text',
  required = true
}: {
  name: string
  label: string
  type?: string
  required?: boolean
}) => (
  <label className="text-sm font-semibold">
    {label}
    <input name={name} type={type} required={required} className="field" />
  </label>
)
