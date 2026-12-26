import type { HospitalData } from './data/hospital'
export type Role =
  | 'ADMIN'
  | 'DOCTOR'
  | 'NURSE'
  | 'PHARMACIST'
  | 'STAFF'
  | 'PATIENT'
  | 'RECEPTIONIST'
  | 'ACCOUNTANT'
  | 'HOUSEKEEPING'
  | 'LAB_TECH'
  | 'RADIOLOGY'
  | 'DELIVERY'
  | 'DIETARY'
  | 'DRIVER'
  | 'SECURITY'
export interface User {
  id: string
  name: string
  email: string
  password: string
  role: Role
  phone?: string
}
export interface Doctor {
  branchIds?: string[]
  bmdcNo?: string
  id: string
  name: string
  specialty: string
  chamber: string
  fee: number
  rating: number
  degree: string
  days: number[]
  from: number
  to: number
  photo?: string
  room?: string
}
export interface Cover {
  partner: string
  policyId: string
  discount: number
}
export interface Claim extends Cover {
  covered: number
  status: 'PENDING' | 'APPROVED' | 'SETTLED'
}
export interface Patient {
  cover?: Cover
  id: string
  name: string
  age?: number
  blood?: string
  allergies?: string
  emergency?: string
  address?: string
  nid?: string
  gender?: 'Male' | 'Female' | 'Other'
  regNo?: string
  family?: { name: string; relation: string; blood: string }[]
  phone?: string
}
export interface Appointment {
  id: string
  patientId: string
  doctorId: string
  date: string
  time: string
  status: 'Pending' | 'Confirmed' | 'Checked-in' | 'In Consultation' | 'Done' | 'Cancelled'
  token?: number
  name?: string
  phone?: string
  mode?: 'video'
  source?: 'Walk-in' | 'Phone'
}
export interface Prescription {
  id: string
  patientId: string
  doctorId: string
  date: string
  medicines: string
  advice: string
  items?: RxItem[]
  tests?: string[]
}
export interface RxItem {
  name: string
  dose: string
  days: number
  meal: string
}
export interface Vital {
  id: string
  patientId: string
  at: string
  bp: string
  pulse: string
  temp: string
  spo2: string
  sugar: string
}
export interface Note {
  id: string
  at: string
  by: string
  text: string
}
export interface Alert {
  id: string
  at: string
  doctorId: string
  text: string
  seen: boolean
}
export interface Admission {
  cover?: Cover
  id: string
  patientId: string
  unit: string
  type: 'Ward' | 'Cabin' | 'ICU'
  since: string
  discharged?: string
}
export interface LabTest {
  id: string
  patientId: string
  test: string
  price: number
  status: 'Pending' | 'Ready'
  result?: string
  home?: string
  sample?: string
  stage?: 'SAMPLE_COLLECTED' | 'PROCESSING' | 'REPORT_READY'
  values?: Record<string, string>
  signedBy?: string
  images?: string[]
}
export interface Delivery {
  status: 'ASSIGNED' | 'PICKED_UP' | 'ON_THE_WAY' | 'DELIVERED'
  cash?: number
  signature?: string
}
export interface Medicine {
  id: string
  name: string
  generic: string
  brand: string
  category: string
  price: number
  stock: number
  prescriptionRequired: boolean
  pack: string
  batch: string
  expiry: string
  cost: number
}
export interface CartItem {
  medicineId: string
  qty: number
}
export interface Order {
  id: string
  patientId: string
  items: CartItem[]
  total: number
  status: string
  name: string
  phone: string
  address: string
  payment: string
  date: string
  prescription?: string
  note?: string
}
export interface Invoice {
  claim?: Claim
  id: string
  patientId: string
  title: string
  amount: number
  paid: boolean
  date?: string
  discount?: number
  apptId?: string
}
export type AmbulanceType = 'ICU Ambulance' | 'AC' | 'Non-AC' | 'Freezer Van'
export interface Ambulance {
  id: string
  caller: string
  phone: string
  pickup: string
  status: 'REQUESTED' | 'DISPATCHED' | 'COMPLETED'
  want?: AmbulanceType
  vehicleId?: string
  at?: string
}
export interface Vehicle {
  id: string
  plate: string
  type: AmbulanceType
  driver: string
  phone: string
  status: 'AVAILABLE' | 'ON_TRIP' | 'MAINTENANCE'
}
export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-'
export interface BloodBatch {
  id: string
  group: BloodGroup
  units: number
  collected: string
  expiry: string
  donorId?: string
}
export interface Donor {
  id: string
  name: string
  phone: string
  group: BloodGroup
  lastDonation?: string
}
export interface BloodRequest {
  id: string
  patientId?: string
  admissionId?: string
  patientName: string
  phone: string
  group: BloodGroup
  units: number
  needBy: string
  reason: string
  status: 'PENDING' | 'APPROVED' | 'REJECTED'
  at: string
}
export type SurgeryStatus = 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'POSTPONED'
export interface Surgery {
  id: string
  patientId: string
  surgeonId: string
  anesthetist: string
  room: string
  date: string
  time: string
  minutes: number
  procedure: string
  status: SurgeryStatus
  checklist: string[]
  preOpNote?: string
  postOpNote?: string
}
export type Triage = 'RED' | 'YELLOW' | 'GREEN'
export interface ErCase {
  id: string
  patientId: string
  complaint: string
  priority: Triage
  arrived: string
  bp?: string
  pulse?: string
  spo2?: string
  bed?: string
  status: 'WAITING' | 'IN_TREATMENT' | 'ADMITTED' | 'DISCHARGED'
}
export type PayMethod = 'Cash' | 'bKash' | 'Nagad' | 'Card' | 'Bank'
/** ADVANCE is a deposit held for the patient; ADJUST spends that deposit on an invoice and moves no money. */
export interface Payment {
  id: string
  at: string
  date: string
  patientId: string
  invoiceId?: string
  kind: 'PAYMENT' | 'ADVANCE' | 'ADJUST' | 'REFUND'
  method: PayMethod | 'Advance'
  amount: number
  by: string
  ref?: string
  shiftId?: string
}
export interface Approval {
  id: string
  type: 'DISCOUNT' | 'REFUND'
  patientId: string
  invoiceId?: string
  amount: number
  reason: string
  by: string
  at: string
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'PAID_OUT'
  decidedBy?: string
}
export interface Shift {
  id: string
  openedBy: string
  openedAt: string
  opening: number
  closedAt?: string
  expected?: number
  counted?: number
  handedTo?: string
  note?: string
}
export interface Expense {
  id: string
  date: string
  category: string
  vendor: string
  note?: string
  amount: number
  status: 'PAID' | 'DUE'
  method?: PayMethod
  shiftId?: string
}
export interface VisitorPass {
  id: string
  type: 'Visitor' | 'Attendant'
  name: string
  phone: string
  relation: string
  patientId: string
  unit: string
  issuedAt: string
  validUntil: string
  returnedAt?: string
}
export interface Laundry {
  id: string
  item: string
  ward: string
  sent: number
  received: number
  damaged: number
  sentAt: string
  closedAt?: string
}
export interface Waste {
  id: string
  date: string
  ward: string
  category: string
  kg: number
  handler: string
  at: string
}
export interface Transport {
  id: string
  kind: 'Wheelchair' | 'Stretcher'
  patient: string
  from: string
  to: string
  urgent: boolean
  status: 'REQUESTED' | 'ASSIGNED' | 'DONE'
  porter?: string
  by: string
  at: string
  doneAt?: string
}
export interface AuditLog {
  id: string
  at: string
  text: string
}
export interface Bed {
  id: string
  type: 'General Ward' | 'Cabin' | 'ICU' | 'Emergency' | 'NICU' | 'PICU' | 'Dialysis / Day care'
  status: 'Available' | 'Occupied' | 'Dirty' | 'Cleaning' | 'Reserved'
  cleaner?: string
  dirtyAt?: string
  readyAt?: string
}
export interface Sale {
  id: string
  date: string
  lines: { name: string; qty: number; price: number }[]
  total: number
  received: number
}
export interface Notice {
  id: string
  to: string
  text: string
  at: string
  read: string[]
}
export interface Leave {
  id: string
  userId: string
  from: string
  to: string
  reason: string
  status: 'Pending' | 'Approved' | 'Rejected'
}
export interface Supplier {
  id: string
  company: string
  contact: string
  due: number
}
export interface PurchaseOrder {
  id: string
  supplierId: string
  kind: 'Medicine' | 'General'
  item: string
  qty: number
  cost: number
  status: 'ORDERED' | 'RECEIVED'
}
export interface Asset {
  id: string
  name: string
  warranty: string
  lastService: string
  nextDue: string
  status: 'WORKING' | 'UNDER_REPAIR' | 'OUT_OF_SERVICE'
}
export interface Ticket {
  id: string
  assetId: string
  issue: string
  by: string
  at: string
  done?: boolean
}
export interface Certificate {
  id: string
  type: 'Birth' | 'Death' | 'Fitness' | 'Discharge'
  at: string
  by: string
  data: Record<string, string>
}
export interface Feedback {
  id: string
  name: string
  kind: string
  text: string
  rating: number
  department?: string
  reply?: string
  status: 'OPEN' | 'ASSIGNED' | 'RESOLVED'
}
export interface Entry {
  id: string
  at: string
  by: string
  ref: string
  data: Record<string, string>
}
export interface Sms {
  id: string
  at: string
  to: string
  phone: string
  channel: 'SMS' | 'WhatsApp'
  text: string
}
export interface Db extends HospitalData {
  sms: Sms[]
  trips: Record<string, string>
  clearances: Record<string, string>
  gateOut: Record<string, string>
  fuel: Entry[]
  parking: Entry[]
  rounds: Entry[]
  fluids: Entry[]
  transfers: Entry[]
  returns: Entry[]
  matches: Entry[]
  suppliers: Supplier[]
  purchases: PurchaseOrder[]
  general: Record<string, number>
  assets: Asset[]
  tickets: Ticket[]
  certificates: Certificate[]
  feedback: Feedback[]
  rates: { hospital: number; lab: number }
  deliveries: Record<string, Delivery>
  diets: Record<string, string>
  meals: Record<string, boolean>
  notices: Notice[]
  chats: { id: string; apptId: string; from: string; text: string }[]
  leaves: Leave[]
  attendance: Record<string, string>
  roster: Record<string, string>
  salaries: Record<string, number>
  sales: Sale[]
  calls: Record<string, string>
  payments: Payment[]
  approvals: Approval[]
  shifts: Shift[]
  expenses: Expense[]
  passes: VisitorPass[]
  laundry: Laundry[]
  waste: Waste[]
  transports: Transport[]
  vehicles: Vehicle[]
  bloodStock: BloodBatch[]
  donors: Donor[]
  bloodRequests: BloodRequest[]
  surgeries: Surgery[]
  erCases: ErCase[]
  beds: Bed[]
  vitals: Vital[]
  given: string[]
  notes: Note[]
  alerts: Alert[]
  users: User[]
  doctors: Doctor[]
  patients: Patient[]
  appointments: Appointment[]
  prescriptions: Prescription[]
  admissions: Admission[]
  labTests: LabTest[]
  medicines: Medicine[]
  cart: CartItem[]
  orders: Order[]
  invoices: Invoice[]
  ambulance: Ambulance[]
  logs: AuditLog[]
  sessionId: string | null
}
