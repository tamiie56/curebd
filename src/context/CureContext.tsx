import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { seed } from '../data/seed'
import type { Appointment, Db, Order, Role, User } from '../types'

const KEY = 'curebd-db-v2'
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
const load = (): Db => {
  try {
    const saved: Partial<Db> = JSON.parse(localStorage.getItem(KEY) ?? '{}')
    return { ...seed, ...saved, prescriptions: [...(saved.prescriptions ?? []), ...seed.prescriptions.filter(s => !saved.prescriptions?.some(x => x.id === s.id))], medicines: !saved.medicines ? seed.medicines : saved.medicines.every(m => m.batch) ? saved.medicines
        : seed.medicines.map(m => ({ ...m, stock: saved.medicines!.find(x => x.id === m.id)?.stock ?? m.stock })),
      orders: (saved.orders ?? []).map(o => ({ ...o, status: o.status === 'Prescription review' ? 'PENDING' : o.status.toUpperCase() })) }
  } catch { return seed }
}
function useStore() {
  const [db, setDb] = useState<Db>(load)
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(db)) } catch { /* storage full or blocked */ } }, [db])
  const log = (d: Db, text: string): Db => ({ ...d, logs: [{ id: uid(), at: new Date().toISOString(), text }, ...d.logs].slice(0, 50) })
  const user = db.users.find(u => u.id === db.sessionId) ?? null

  const login = (email: string, password: string): User | null => {
    const found = db.users.find(u => u.email === email.trim().toLowerCase() && u.password === password) ?? null
    if (found) setDb(d => log({ ...d, sessionId: found.id }, `${found.name} signed in`))
    return found
  }
  const signup = (name: string, email: string, password: string): User | null => {
    const mail = email.trim().toLowerCase()
    if (db.users.some(u => u.email === mail)) return null
    const u: User = { id: uid(), name: name.trim(), email: mail, password, role: 'PATIENT' }
    setDb(d => log({ ...d, users: [...d.users, u], patients: [...d.patients, { id: u.id, name: u.name }], sessionId: u.id }, `${u.name} signed up`))
    return u
  }
  const switchRole = (role: Role) => {
    const demo = seed.users.find(u => u.role === role)!
    setDb(d => log({ ...d, sessionId: demo.id }, `Demo switch to ${role}`))
  }
  const logout = () => setDb(d => ({ ...d, sessionId: null }))
  const addToCart = (medicineId: string) => setDb(d => {
    const stock = d.medicines.find(m => m.id === medicineId)?.stock ?? 0
    const qty = d.cart.find(c => c.medicineId === medicineId)?.qty ?? 0
    if (qty >= stock) return d
    return { ...d, cart: [...d.cart.filter(c => c.medicineId !== medicineId), { medicineId, qty: qty + 1 }] }
  })
  const book = (a: { doctorId: string; date: string; time: string; name: string; phone: string }): Appointment | null => {
    if (db.appointments.some(x => x.status !== 'Cancelled' && x.doctorId === a.doctorId && x.date === a.date && x.time === a.time)) return null
    const patientId = user?.role === 'PATIENT' ? user.id : uid()
    const token = db.appointments.filter(x => x.doctorId === a.doctorId && x.date === a.date).length + 1
    const appt: Appointment = { ...a, id: uid(), patientId, token, status: 'Pending' }
    setDb(d => log({ ...d, appointments: [...d.appointments, appt],
      patients: d.patients.some(p => p.id === patientId) ? d.patients : [...d.patients, { id: patientId, name: a.name, phone: a.phone }] }, `${a.name} booked an appointment`))
    return appt
  }
  const requestAmbulance = (caller: string, phone: string, pickup: string) =>
    setDb(d => log({ ...d, ambulance: [{ id: uid(), caller, phone, pickup, status: 'Requested' }, ...d.ambulance] }, `Ambulance requested by ${caller}`))
  const requestTest = (test: string, price: number) =>
    setDb(d => ({ ...d, labTests: [...d.labTests, { id: uid(), patientId: d.sessionId!, test, price, status: 'Pending' }] }))
  const setQty = (medicineId: string, qty: number) => setDb(d => {
    const max = d.medicines.find(m => m.id === medicineId)?.stock ?? 0
    return { ...d, cart: d.cart.flatMap(c => c.medicineId !== medicineId ? [c] : qty > 0 ? [{ ...c, qty: Math.min(qty, max) }] : []) }
  })
  const placeOrder = (info: Pick<Order, 'name' | 'phone' | 'address' | 'payment' | 'total' | 'prescription' | 'note'>, fromCart: boolean): string => {
    const id = 'ORD-' + uid().slice(-6).toUpperCase()
    const patientId = user?.role === 'PATIENT' ? user.id : 'guest'
    setDb(d => {
      const items = fromCart ? d.cart : []
      const order: Order = { ...info, id, patientId, items, date: new Date().toLocaleDateString('en-GB'), status: 'PENDING' }
      return log({ ...d, orders: [order, ...d.orders], cart: fromCart ? [] : d.cart,
        medicines: d.medicines.map(m => ({ ...m, stock: m.stock - (items.find(i => i.medicineId === m.id)?.qty ?? 0) })) }, `Order ${id} placed`)
    })
    return id
  }
  const setOrderStatus = (id: string, status: string) => setDb(d => ({ ...d, orders: d.orders.map(o => o.id === id ? { ...o, status } : o) }))
  const update = (change: (d: Db) => Partial<Db>, message: string) => setDb(d => log({ ...d, ...change(d) }, message))
  const bill = (d: Db, patientId: string, title: string, amount: number) =>
    [{ id: 'INV-' + uid().slice(-6).toUpperCase(), patientId, title, amount, paid: false, date: new Date().toLocaleDateString('en-GB') }, ...d.invoices]
  const reset = () => setDb(seed)
  return { db, setDb, user, login, signup, logout, switchRole, addToCart, book, requestAmbulance, requestTest, setQty, placeOrder, setOrderStatus, update, bill, reset }
}
const Ctx = createContext<ReturnType<typeof useStore> | null>(null)
export function CureProvider({ children }: { children: ReactNode }) {
  return <Ctx.Provider value={useStore()}>{children}</Ctx.Provider>
}
export const useCure = () => useContext(Ctx)!
export const home: Record<Role, string> = { ADMIN: '/admin', DOCTOR: '/doctor', NURSE: '/nurse', STAFF: '/staff', PHARMACIST: '/pharmacy-admin', PATIENT: '/patient' }
