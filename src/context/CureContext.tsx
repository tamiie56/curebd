import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { seed } from '../data/seed'
import { addMore } from '../data/more'
import { backfill, withSms, withUhid } from './extras'
import { notices } from './notify'
import type {
  AmbulanceType,
  Appointment,
  BloodRequest,
  Db,
  Donor,
  ErCase,
  Order,
  LabTest,
  Delivery,
  Role,
  User
} from '../types'
import {
  addDays,
  applyCover,
  coverFor,
  today,
  usableUnits,
  nextToken,
  DONOR_GAP_DAYS,
  SHELF_DAYS
} from '../utils'

export const KEY = 'curebd-db-v2'
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
export const load = (): Db => {
  try {
    const saved: Partial<Db> = JSON.parse(localStorage.getItem(KEY) ?? '{}')
    return {
      ...seed,
      ...saved,
      prescriptions: [
        ...(saved.prescriptions ?? []),
        ...seed.prescriptions.filter(s => !saved.prescriptions?.some(x => x.id === s.id))
      ],
      medicines: !saved.medicines
        ? seed.medicines
        : saved.medicines.every(m => m.batch)
          ? saved.medicines
          : seed.medicines.map(m => ({
              ...m,
              stock: saved.medicines!.find(x => x.id === m.id)?.stock ?? m.stock
            })),
      // Demo accounts added by newer versions, so the role switcher keeps working on old saved data
      users: [...(saved.users ?? []), ...seed.users.filter(s => !saved.users?.some(x => x.id === s.id))],
      // Before Part 11 a freed bed was saved as 'Cleaning' with no cleaner: that is now 'Dirty'
      beds: (saved.beds ?? seed.beds).map(b =>
        b.status === 'Cleaning' && !b.cleaner ? { ...b, status: 'Dirty' as const } : b
      ),
      // Keep demo patients that newer seed data refers to
      patients: [
        ...(saved.patients ?? []),
        ...seed.patients.filter(s => !saved.patients?.some(x => x.id === s.id))
      ],
      // Ambulance records saved before Part 8 used 'Requested' / 'Dispatched' and had no vehicle
      ambulance: (saved.ambulance ?? seed.ambulance).map(a => ({
        ...a,
        status: a.status.toUpperCase() as Db['ambulance'][number]['status'],
        vehicleId: a.vehicleId ?? (a.id === 'am1' ? 'v1' : undefined)
      })),
      orders: (saved.orders ?? []).map(o => ({
        ...o,
        status: o.status === 'Prescription review' ? 'PENDING' : o.status.toUpperCase()
      }))
    }
  } catch {
    return seed
  }
}
/** Records when a bed was vacated and when it became ready again, whichever screen changed it. */
function stampBeds(a: Db, b: Db): Db {
  if (a.beds === b.beds) return b
  const at = new Date().toISOString()
  return {
    ...b,
    beds: b.beds.map(bed => {
      const old = a.beds.find(x => x.id === bed.id)
      if (!old || old.status === bed.status) return bed
      if (bed.status === 'Dirty') return { ...bed, dirtyAt: at, cleaner: undefined, readyAt: undefined }
      if (bed.status === 'Cleaning') return bed
      return {
        ...bed,
        cleaner: undefined,
        readyAt:
          bed.status === 'Available' && (old.status === 'Dirty' || old.status === 'Cleaning') ? at : undefined
      }
    })
  }
}
function useStore() {
  const [db, setRaw] = useState<Db>(() => addMore(backfill(load())))
  // every change goes through here, so notifications follow from what changed
  const setDb = (change: (d: Db) => Db) =>
    setRaw(d => {
      const next = withSms(d, withUhid(stampBeds(d, change(d)))),
        fresh = notices(d, next)
      return fresh.length ? { ...next, notices: [...fresh, ...next.notices].slice(0, 100) } : next
    })
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(db))
    } catch {
      /* storage full or blocked */
    }
  }, [db])
  const log = (d: Db, text: string): Db => ({
    ...d,
    logs: [{ id: uid(), at: new Date().toISOString(), text }, ...d.logs].slice(0, 50)
  })
  const user = db.users.find(u => u.id === db.sessionId) ?? null

  const login = (email: string, password: string): User | null => {
    const found =
      db.users.find(u => u.email === email.trim().toLowerCase() && u.password === password) ?? null
    if (found) setDb(d => log({ ...d, sessionId: found.id }, `${found.name} signed in`))
    return found
  }
  const signup = (name: string, email: string, password: string): User | null => {
    const mail = email.trim().toLowerCase()
    if (db.users.some(u => u.email === mail)) return null
    const u: User = { id: uid(), name: name.trim(), email: mail, password, role: 'PATIENT' }
    setDb(d =>
      log(
        {
          ...d,
          users: [...d.users, u],
          patients: [...d.patients, { id: u.id, name: u.name }],
          sessionId: u.id
        },
        `${u.name} signed up`
      )
    )
    return u
  }
  const switchRole = (role: Role) => {
    const demo = seed.users.find(u => u.role === role)!
    setDb(d => log({ ...d, sessionId: demo.id }, `Demo switch to ${role}`))
  }
  const logout = () => setDb(d => ({ ...d, sessionId: null }))
  const addToCart = (medicineId: string) =>
    setDb(d => {
      const stock = d.medicines.find(m => m.id === medicineId)?.stock ?? 0
      const qty = d.cart.find(c => c.medicineId === medicineId)?.qty ?? 0
      if (qty >= stock) return d
      return {
        ...d,
        cart: [...d.cart.filter(c => c.medicineId !== medicineId), { medicineId, qty: qty + 1 }]
      }
    })
  const book = (a: {
    doctorId: string
    date: string
    time: string
    name: string
    phone: string
    mode?: 'video'
    source?: 'Walk-in' | 'Phone'
    patientId?: string
  }): Appointment | null => {
    if (
      db.appointments.some(
        x => x.status !== 'Cancelled' && x.doctorId === a.doctorId && x.date === a.date && x.time === a.time
      )
    )
      return null
    // a returning patient keeps one record: same phone and same name
    const patientId =
      user?.role === 'PATIENT'
        ? user.id
        : a.patientId ||
          (db.patients.find(p => p.phone === a.phone && p.name.toLowerCase() === a.name.toLowerCase())?.id ??
            uid())
    const token = nextToken(db.appointments, a.doctorId, a.date)
    const appt: Appointment = { ...a, id: uid(), patientId, token, status: 'Pending' }
    setDb(d =>
      log(
        {
          ...d,
          appointments: [...d.appointments, appt],
          patients: d.patients.some(p => p.id === patientId)
            ? d.patients
            : [...d.patients, { id: patientId, name: a.name, phone: a.phone }]
        },
        `${a.name} booked an appointment`
      )
    )
    return appt
  }
  const requestAmbulance = (caller: string, phone: string, pickup: string, want?: AmbulanceType) =>
    setDb(d =>
      log(
        {
          ...d,
          ambulance: [
            { id: uid(), caller, phone, pickup, want, status: 'REQUESTED', at: new Date().toISOString() },
            ...d.ambulance
          ]
        },
        `Ambulance requested by ${caller}`
      )
    )
  const requestTest = (test: string, price: number) =>
    setDb(d => ({
      ...d,
      labTests: [...d.labTests, { id: uid(), patientId: d.sessionId!, test, price, status: 'Pending' }]
    }))
  const setQty = (medicineId: string, qty: number) =>
    setDb(d => {
      const max = d.medicines.find(m => m.id === medicineId)?.stock ?? 0
      return {
        ...d,
        cart: d.cart.flatMap(c =>
          c.medicineId !== medicineId ? [c] : qty > 0 ? [{ ...c, qty: Math.min(qty, max) }] : []
        )
      }
    })
  const placeOrder = (
    info: Pick<Order, 'name' | 'phone' | 'address' | 'payment' | 'total' | 'prescription' | 'note'>,
    fromCart: boolean
  ): string => {
    const id = 'ORD-' + uid().slice(-6).toUpperCase()
    const patientId = user?.role === 'PATIENT' ? user.id : 'guest'
    setDb(d => {
      const items = fromCart ? d.cart : []
      const order: Order = {
        ...info,
        id,
        patientId,
        items,
        date: new Date().toLocaleDateString('en-GB'),
        status: 'PENDING'
      }
      return log(
        {
          ...d,
          orders: [order, ...d.orders],
          cart: fromCart ? [] : d.cart,
          medicines: d.medicines.map(m => ({
            ...m,
            stock: m.stock - (items.find(i => i.medicineId === m.id)?.qty ?? 0)
          }))
        },
        `Order ${id} placed`
      )
    })
    return id
  }
  const setOrderStatus = (id: string, status: string) =>
    setDb(d => ({ ...d, orders: d.orders.map(o => (o.id === id ? { ...o, status } : o)) }))
  const update = (change: (d: Db) => Partial<Db>, message: string) =>
    setDb(d => log({ ...d, ...change(d) }, message))
  const bill = (d: Db, patientId: string, title: string, amount: number) => [
    {
      id: 'INV-' + uid().slice(-6).toUpperCase(),
      patientId,
      title,
      ...applyCover(amount, coverFor(d, patientId)),
      date: new Date().toLocaleDateString('en-GB')
    },
    ...d.invoices
  ]
  const reset = () => setRaw(addMore(backfill(seed)))

  // Ambulance dispatch
  const dispatch = (requestId: string, vehicleId: string) =>
    setDb(d => {
      const r = d.ambulance.find(x => x.id === requestId),
        v = d.vehicles.find(x => x.id === vehicleId)
      if (r?.status !== 'REQUESTED' || v?.status !== 'AVAILABLE') return d
      return log(
        {
          ...d,
          ambulance: d.ambulance.map(x => (x === r ? { ...x, vehicleId, status: 'DISPATCHED' } : x)),
          vehicles: d.vehicles.map(x => (x === v ? { ...x, status: 'ON_TRIP' } : x))
        },
        `${v.driver} dispatched to ${r.pickup}`
      )
    })
  const completeTrip = (requestId: string) =>
    setDb(d => {
      const r = d.ambulance.find(x => x.id === requestId)
      if (r?.status !== 'DISPATCHED') return d
      return log(
        {
          ...d,
          ambulance: d.ambulance.map(x => (x === r ? { ...x, status: 'COMPLETED' } : x)),
          vehicles: d.vehicles.map(x => (x.id === r.vehicleId ? { ...x, status: 'AVAILABLE' } : x))
        },
        `Ambulance trip for ${r.caller} completed`
      )
    })

  // Blood bank
  const registerDonor = (info: Omit<Donor, 'id'>): boolean => {
    if (db.donors.some(x => x.phone === info.phone)) return false
    setDb(d => log({ ...d, donors: [{ ...info, id: uid() }, ...d.donors] }, `Donor registered: ${info.name}`))
    return true
  }
  const requestBlood = (
    info: Pick<BloodRequest, 'patientId' | 'patientName' | 'phone' | 'group' | 'units' | 'needBy' | 'reason'>
  ): string => {
    const id = 'BR-' + uid().slice(-6).toUpperCase()
    const patientId = info.patientId || (user?.role === 'PATIENT' ? user.id : undefined)
    setDb(d =>
      log(
        {
          ...d,
          bloodRequests: [
            {
              ...info,
              id,
              patientId,
              admissionId: d.admissions.find(a => a.patientId === patientId && !a.discharged)?.id,
              status: 'PENDING',
              at: new Date().toISOString()
            },
            ...d.bloodRequests
          ]
        },
        `Blood request ${id}: ${info.units} unit(s) ${info.group}`
      )
    )
    return id
  }
  const decideBlood = (id: string, approve: boolean) =>
    setDb(d => {
      const r = d.bloodRequests.find(x => x.id === id)
      if (r?.status !== 'PENDING' || (approve && usableUnits(d.bloodStock, r.group) < r.units)) return d
      let need = approve ? r.units : 0
      // Issue the units that expire soonest first; expired units are never issued
      const taken = new Map<string, number>()
      for (const b of d.bloodStock
        .filter(x => x.group === r.group && x.expiry >= today())
        .sort((a, b) => a.expiry.localeCompare(b.expiry))) {
        const n = Math.min(need, b.units)
        taken.set(b.id, n)
        need -= n
      }
      return log(
        {
          ...d,
          bloodStock: d.bloodStock
            .map(b => ({ ...b, units: b.units - (taken.get(b.id) ?? 0) }))
            .filter(b => b.units > 0),
          bloodRequests: d.bloodRequests.map(x =>
            x === r ? { ...x, status: approve ? 'APPROVED' : 'REJECTED' } : x
          )
        },
        `Blood request ${id} ${approve ? 'approved' : 'rejected'}`
      )
    })
  /** Returns why the donation cannot be logged, or null once it is saved. */
  const logDonation = (donorId: string, collected: string): string | null => {
    const donor = db.donors.find(x => x.id === donorId)
    if (!donor) return 'Choose a registered donor.'
    if (collected > today()) return 'Collection date cannot be in the future.'
    if (donor.lastDonation && collected < addDays(donor.lastDonation, DONOR_GAP_DAYS))
      return `${donor.name} donated on ${donor.lastDonation} and is eligible again from ${addDays(donor.lastDonation, DONOR_GAP_DAYS)}.`
    setDb(d =>
      log(
        {
          ...d,
          donors: d.donors.map(x => (x.id === donorId ? { ...x, lastDonation: collected } : x)),
          bloodStock: [
            ...d.bloodStock,
            {
              id: uid(),
              group: donor.group,
              units: 1,
              collected,
              expiry: addDays(collected, SHELF_DAYS),
              donorId
            }
          ]
        },
        `${donor.group} donation from ${donor.name}`
      )
    )
    return null
  }

  // Emergency room
  const erIntake = (
    info: Pick<ErCase, 'complaint' | 'priority' | 'bp' | 'pulse' | 'spo2'> & {
      patientId?: string
      name: string
      age?: number
      phone?: string
    }
  ) => {
    const { patientId, name, age, phone, ...rest } = info
    const pid = patientId || uid()
    setDb(d =>
      log(
        {
          ...d,
          patients: patientId ? d.patients : [...d.patients, { id: pid, name, age, phone }],
          erCases: [
            ...d.erCases,
            { ...rest, id: uid(), patientId: pid, arrived: new Date().toISOString(), status: 'WAITING' }
          ]
        },
        `ER intake (${info.priority})`
      )
    )
  }
  const erTreat = (caseId: string, bed: string) =>
    setDb(d => {
      const c = d.erCases.find(x => x.id === caseId)
      if (c?.status !== 'WAITING' || d.beds.find(b => b.id === bed)?.status !== 'Available') return d
      return log(
        {
          ...d,
          erCases: d.erCases.map(x => (x === c ? { ...x, bed, status: 'IN_TREATMENT' } : x)),
          beds: d.beds.map(b => (b.id === bed ? { ...b, status: 'Occupied' } : b))
        },
        `ER treatment started in ${bed}`
      )
    })
  /** Discharges from the ER, or admits to an inpatient bed when a unit is given. */
  const erClose = (caseId: string, unit?: string) =>
    setDb(d => {
      const c = d.erCases.find(x => x.id === caseId)
      if (!c || c.status === 'ADMITTED' || c.status === 'DISCHARGED') return d
      const target = d.beds.find(b => b.id === unit)
      if (
        unit &&
        (target?.status !== 'Available' ||
          d.admissions.some(a => a.patientId === c.patientId && !a.discharged))
      )
        return d
      return log(
        {
          ...d,
          erCases: d.erCases.map(x => (x === c ? { ...x, status: unit ? 'ADMITTED' : 'DISCHARGED' } : x)),
          beds: d.beds.map(b =>
            b.id === c.bed ? { ...b, status: 'Dirty' } : b.id === unit ? { ...b, status: 'Occupied' } : b
          ),
          admissions: unit
            ? [
                ...d.admissions,
                {
                  id: `ad${Date.now()}`,
                  patientId: c.patientId,
                  unit,
                  type: target!.type === 'ICU' ? 'ICU' : target!.type === 'Cabin' ? 'Cabin' : 'Ward',
                  since: today()
                }
              ]
            : d.admissions
        },
        unit ? `ER patient admitted to ${unit}` : 'ER patient discharged'
      )
    })
  /** Publishes a report to the patient's record; the test is billed only the first time. */
  const publishReport = (id: string, patch: Partial<LabTest>) =>
    setDb(d => {
      const t = d.labTests.find(x => x.id === id)
      if (!t || t.status === 'Ready') return d
      return log(
        {
          ...d,
          labTests: d.labTests.map(x =>
            x === t ? { ...x, ...patch, status: 'Ready', stage: 'REPORT_READY', signedBy: user?.name } : x
          ),
          invoices: bill(d, t.patientId, `Lab: ${t.test}`, t.price)
        },
        `${t.test} report ready`
      )
    })
  const collectSample = (id: string) =>
    update(
      d => ({
        labTests: d.labTests.map(t =>
          t.id === id && !t.stage
            ? { ...t, stage: 'SAMPLE_COLLECTED', sample: 'SMP-' + uid().slice(-7).toUpperCase() }
            : t
        )
      }),
      'Sample collected'
    )
  const setDelivery = (id: string, patch: Delivery) =>
    update(
      d => ({
        deliveries: { ...d.deliveries, [id]: { ...d.deliveries[id], ...patch } },
        orders: d.orders.map(o =>
          o.id !== id || patch.status === 'PICKED_UP' || patch.status === 'ASSIGNED'
            ? o
            : { ...o, status: patch.status === 'ON_THE_WAY' ? 'OUT_FOR_DELIVERY' : 'DELIVERED' }
        )
      }),
      `${id}: ${patch.status}`
    )
  return {
    publishReport,
    collectSample,
    setDelivery,
    db,
    setDb,
    user,
    login,
    signup,
    logout,
    switchRole,
    addToCart,
    book,
    requestAmbulance,
    requestTest,
    setQty,
    placeOrder,
    setOrderStatus,
    update,
    bill,
    reset,
    dispatch,
    completeTrip,
    registerDonor,
    requestBlood,
    decideBlood,
    logDonation,
    erIntake,
    erTreat,
    erClose
  }
}
const Ctx = createContext<ReturnType<typeof useStore> | null>(null)
export function CureProvider({ children }: { children: ReactNode }) {
  return <Ctx.Provider value={useStore()}>{children}</Ctx.Provider>
}
export const useCure = () => useContext(Ctx)!
export const home: Record<Role, string> = {
  ADMIN: '/admin',
  DOCTOR: '/doctor',
  NURSE: '/nurse',
  STAFF: '/staff',
  PHARMACIST: '/pharmacy-admin',
  PATIENT: '/patient',
  RECEPTIONIST: '/receptionist',
  ACCOUNTANT: '/accounts',
  HOUSEKEEPING: '/housekeeping',
  LAB_TECH: '/lab-tech',
  RADIOLOGY: '/radiology',
  DELIVERY: '/delivery',
  DIETARY: '/dietary',
  DRIVER: '/driver',
  SECURITY: '/security'
}
export const roleLabel: Record<Role, string> = {
  ADMIN: 'Admin',
  DOCTOR: 'Doctor',
  NURSE: 'Nurse',
  STAFF: 'Emergency and lab staff',
  PHARMACIST: 'Pharmacist',
  PATIENT: 'Patient',
  RECEPTIONIST: 'Front desk',
  ACCOUNTANT: 'Cashier and accounts',
  HOUSEKEEPING: 'Housekeeping',
  LAB_TECH: 'Lab technician',
  RADIOLOGY: 'Radiology',
  DELIVERY: 'Delivery rider',
  DIETARY: 'Dietary and canteen',
  DRIVER: 'Ambulance driver',
  SECURITY: 'Security and gate'
}
