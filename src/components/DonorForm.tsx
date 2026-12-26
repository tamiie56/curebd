import { useState, type FormEvent } from 'react'
import { useCure } from '../context/CureContext'
import { today, BLOOD_GROUPS } from '../utils'
import type { BloodGroup } from '../types'

export default function DonorForm() {
  const { registerDonor } = useCure()
  const [note, setNote] = useState('')
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>
    if (
      !registerDonor({
        name: f.name.trim(),
        phone: f.phone,
        group: f.group as BloodGroup,
        lastDonation: f.last || undefined
      })
    )
      return setNote('This number is already registered as a donor.')
    setNote(`Thank you, ${f.name.trim()}. You are on the donor list.`)
    e.currentTarget.reset()
  }
  return (
    <form onSubmit={submit} className="panel space-y-2">
      <h2 className="font-bold">Register as a donor</h2>
      <input required name="name" aria-label="Donor name" placeholder="Full name" className="field" />
      <input
        required
        name="phone"
        type="tel"
        pattern="01[3-9][0-9]{8}"
        title="11-digit mobile number"
        aria-label="Donor mobile"
        placeholder="01XXXXXXXXX"
        className="field"
      />
      <select required name="group" aria-label="Donor blood group" className="field">
        <option value="">Blood group</option>
        {BLOOD_GROUPS.map(g => (
          <option key={g}>{g}</option>
        ))}
      </select>
      <label className="block text-sm">
        Last donation (leave empty if never)
        <input type="date" name="last" max={today()} className="field" />
      </label>
      <button className="btn">Register donor</button>
      {note && (
        <p role="status" className="text-sm">
          {note}
        </p>
      )}
    </form>
  )
}
