export type Role = 'ADMIN' | 'DOCTOR' | 'NURSE' | 'PHARMACIST' | 'STAFF' | 'PATIENT'
export interface User { id: string; name: string; email: string; password: string; role: Role; phone?: string }
export interface Doctor { id: string; name: string; specialty: string; chamber: string; fee: number; rating: number; degree: string; days: number[]; from: number; to: number; photo?: string }
export interface Cover { partner: string; policyId: string; discount: number }
export interface Claim extends Cover { covered: number; status: 'PENDING' | 'APPROVED' | 'SETTLED' }
export interface Patient { cover?: Cover; id: string; name: string; age?: number; blood?: string; allergies?: string; emergency?: string; address?: string; family?: { name: string; relation: string; blood: string }[]; phone?: string }
export interface Appointment { id: string; patientId: string; doctorId: string; date: string; time: string; status: 'Pending' | 'Confirmed' | 'Checked-in' | 'In Consultation' | 'Done' | 'Cancelled'; token?: number; name?: string; phone?: string; mode?: 'video' }
export interface Prescription { id: string; patientId: string; doctorId: string; date: string; medicines: string; advice: string; items?: RxItem[]; tests?: string[] }
export interface RxItem { name: string; dose: string; days: number; meal: string }
export interface Vital { id: string; patientId: string; at: string; bp: string; pulse: string; temp: string; spo2: string; sugar: string }
export interface Note { id: string; at: string; by: string; text: string }
export interface Alert { id: string; at: string; doctorId: string; text: string; seen: boolean }
export interface Admission { cover?: Cover; id: string; patientId: string; unit: string; type: 'Ward' | 'Cabin' | 'ICU'; since: string; discharged?: string }
export interface LabTest { id: string; patientId: string; test: string; price: number; status: 'Pending' | 'Ready'; result?: string; home?: string }
export interface Medicine { id: string; name: string; generic: string; brand: string; category: string; price: number; stock: number; prescriptionRequired: boolean; pack: string; batch: string; expiry: string; cost: number }
export interface CartItem { medicineId: string; qty: number }
export interface Order { id: string; patientId: string; items: CartItem[]; total: number; status: string; name: string; phone: string; address: string; payment: string; date: string; prescription?: string; note?: string }
export interface Invoice { claim?: Claim; id: string; patientId: string; title: string; amount: number; paid: boolean; date?: string }
export type AmbulanceType = 'ICU Ambulance' | 'AC' | 'Non-AC' | 'Freezer Van'
export interface Ambulance { id: string; caller: string; phone: string; pickup: string; status: 'REQUESTED' | 'DISPATCHED' | 'COMPLETED'; want?: AmbulanceType; vehicleId?: string; at?: string }
export interface Vehicle { id: string; plate: string; type: AmbulanceType; driver: string; phone: string; status: 'AVAILABLE' | 'ON_TRIP' | 'MAINTENANCE' }
export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-'
export interface BloodBatch { id: string; group: BloodGroup; units: number; collected: string; expiry: string; donorId?: string }
export interface Donor { id: string; name: string; phone: string; group: BloodGroup; lastDonation?: string }
export interface BloodRequest { id: string; patientId?: string; admissionId?: string; patientName: string; phone: string; group: BloodGroup; units: number; needBy: string; reason: string; status: 'PENDING' | 'APPROVED' | 'REJECTED'; at: string }
export type SurgeryStatus = 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'POSTPONED'
export interface Surgery { id: string; patientId: string; surgeonId: string; anesthetist: string; room: string; date: string; time: string; minutes: number; procedure: string; status: SurgeryStatus; checklist: string[]; preOpNote?: string; postOpNote?: string }
export type Triage = 'RED' | 'YELLOW' | 'GREEN'
export interface ErCase { id: string; patientId: string; complaint: string; priority: Triage; arrived: string; bp?: string; pulse?: string; spo2?: string; bed?: string; status: 'WAITING' | 'IN_TREATMENT' | 'ADMITTED' | 'DISCHARGED' }
export interface AuditLog { id: string; at: string; text: string }
export interface Bed { id: string; type: 'General Ward' | 'Cabin' | 'ICU' | 'Emergency'; status: 'Available' | 'Occupied' | 'Cleaning' | 'Reserved' }
export interface Sale { id: string; date: string; lines: { name: string; qty: number; price: number }[]; total: number; received: number }
export interface Notice { id: string; to: string; text: string; at: string; read: string[] }
export interface Leave { id: string; userId: string; from: string; to: string; reason: string; status: 'Pending' | 'Approved' | 'Rejected' }
export interface Db {
  notices: Notice[]; chats: { id: string; apptId: string; from: string; text: string }[]; leaves: Leave[]; attendance: Record<string, string>; roster: Record<string, string>; salaries: Record<string, number>
  sales: Sale[]
  vehicles: Vehicle[]; bloodStock: BloodBatch[]; donors: Donor[]; bloodRequests: BloodRequest[]; surgeries: Surgery[]; erCases: ErCase[]
  beds: Bed[]; vitals: Vital[]; given: string[]; notes: Note[]; alerts: Alert[]
  users: User[]; doctors: Doctor[]; patients: Patient[]; appointments: Appointment[]; prescriptions: Prescription[]
  admissions: Admission[]; labTests: LabTest[]; medicines: Medicine[]; cart: CartItem[]; orders: Order[]
  invoices: Invoice[]; ambulance: Ambulance[]; logs: AuditLog[]; sessionId: string | null
}
