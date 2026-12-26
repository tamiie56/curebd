import type { Db } from '../types'
export const SHIFTS = ['Off', 'Morning', 'Evening', 'Night']
export const ATTENDANCE = ['Present', 'Absent', 'Late', 'On Leave']
const PAY: Record<string, number> = {
  DOCTOR: 80000,
  NURSE: 32000,
  PHARMACIST: 30000,
  STAFF: 22000,
  RECEPTIONIST: 24000,
  ACCOUNTANT: 35000,
  HOUSEKEEPING: 16000
}
export const employees = (db: Db) =>
  [
    ...db.users.filter(u => u.role in PAY),
    ...db.doctors
      .filter(d => !db.users.some(u => u.id === d.id))
      .map(d => ({ id: d.id, name: d.name, role: 'DOCTOR' }))
  ].map(e => ({ id: e.id, name: e.name, role: e.role, salary: db.salaries[e.id] ?? PAY[e.role] }))
export const onLeave = (db: Db, userId: string, date: string) =>
  db.leaves.some(l => l.userId === userId && l.status === 'Approved' && l.from <= date && date <= l.to)
