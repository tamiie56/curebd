export interface Branch {
  id: string
  name: string
  address: string
  hotline: string
  services: string
}
export interface Surgery {
  id: string
  name: string
  department: string
  price: number
  includes: string
}
export interface Callback {
  id: string
  name: string
  phone: string
  about: string
  at: string
  done?: boolean
}
export interface Job {
  id: string
  title: string
  dept: string
  detail: string
}
export interface Application {
  id: string
  name: string
  phone: string
  email: string
  role: string
  note: string
  status: 'NEW' | 'SHORTLISTED' | 'REJECTED'
}
export interface Article {
  id: string
  title: string
  type: string
  body: string
  date: string
}
export interface Notice {
  enabled: boolean
  text: string
  type: 'info' | 'warning' | 'promo'
}
export interface HospitalData {
  branches: Branch[]
  surgeryPackages: Surgery[]
  callbacks: Callback[]
  jobOpenings: Job[]
  jobApplications: Application[]
  articles: Article[]
  noticeBanner: Notice
}
const branch = (id: string, name: string): Branch => ({
  id,
  name,
  address: `${name} (add full address)`,
  hotline: '',
  services: 'Consultation, Lab, Pharmacy'
})
export const hospital: HospitalData = {
  branches: [
    branch('dhanmondi', 'Dhanmondi'),
    branch('uttara', 'Uttara'),
    branch('mirpur', 'Mirpur'),
    branch('chattogram', 'Chattogram'),
    branch('sylhet', 'Sylhet')
  ],
  surgeryPackages: [
    ['Appendectomy', 'Medicine', 55000, '2 days: surgery, general ward, routine medicine'],
    ['Cesarean delivery', 'Gynecology', 65000, '3 days: surgery, cabin, newborn check'],
    ['Knee replacement', 'Orthopedics', 250000, '5 days: surgery, implant, physiotherapy']
  ].map(
    ([name, department, price, includes], i) =>
      ({ id: `s${i}`, name, department, price, includes }) as Surgery
  ),
  callbacks: [],
  jobApplications: [],
  jobOpenings: [
    {
      id: 'j1',
      title: 'Staff Nurse',
      dept: 'Nursing',
      detail: 'Diploma or BSc in Nursing with BNMC registration.'
    },
    { id: 'j2', title: 'Pharmacist', dept: 'Pharmacy', detail: 'Registered pharmacist, shift duty.' }
  ],
  articles: [
    {
      id: 'a1',
      title: 'Staying safe from dengue',
      type: 'Health tip',
      date: '2026-12-01',
      body: 'Remove standing water around your home and use mosquito nets. See a doctor quickly if fever comes with severe pain, vomiting or bleeding.'
    }
  ],
  noticeBanner: { enabled: false, text: '', type: 'info' }
}
// demo link between doctors and branches, used until a doctor has its own branchIds
export const branchIdsFor = (d: { branchIds?: string[] }, i: number) =>
  d.branchIds ?? [...new Set(['dhanmondi', hospital.branches[i % 5].id])]
