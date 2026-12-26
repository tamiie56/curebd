import type { FormEvent } from 'react'
import { formData } from '../utils'
/** Each field is [name, label, input type or a list of options]. Every field is required. */
export type Field = [string, string, (string | [string, string][])?]
export function QuickForm({
  fields,
  action,
  onSave
}: {
  fields: Field[]
  action: string
  onSave: (v: Record<string, string>) => void
}) {
  const save = (e: FormEvent<HTMLFormElement>) => {
    const form = e.currentTarget
    onSave(formData(e))
    form.reset()
  }
  return (
    <form onSubmit={save} className="panel grid gap-3 sm:grid-cols-2 print:hidden">
      {fields.map(([name, label, type = 'text']) => (
        <label key={name} className="text-sm">
          {label}
          {Array.isArray(type) ? (
            <select required name={name} className="field">
              {type.map(([v, t]) => (
                <option key={v} value={v}>
                  {t}
                </option>
              ))}
            </select>
          ) : (
            <input
              required
              name={name}
              type={type}
              min={type === 'number' ? 1 : undefined}
              className="field"
            />
          )}
        </label>
      ))}
      <button className="btn self-end">{action}</button>
    </form>
  )
}
export const opts = (...list: string[]) => list.map(x => [x, x] as [string, string])
