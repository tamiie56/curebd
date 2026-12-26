import type { Db, Doctor, Medicine } from '../types'
const doc = (
  id: string,
  name: string,
  specialty: string,
  branch: string,
  fee: number,
  degree: string
): Doctor => ({
  id,
  name: `Dr. ${name}`,
  specialty,
  chamber: `Sat–Thu, 5–8 PM, ${branch}`,
  fee,
  rating: 4.6,
  degree,
  days: [6, 0, 1, 2, 3, 4],
  from: 17,
  to: 20,
  branchIds: [branch.toLowerCase()]
})
export const moreDoctors: Doctor[] = [
  doc('x1', 'Mahbub Alam', 'Medicine', 'Dhanmondi', 900, 'MBBS, FCPS'),
  doc('x2', 'Sabrina Ahmed', 'Dermatology', 'Uttara', 1000, 'MBBS, DDV'),
  doc('x3', 'Tanvir Hasan', 'ENT', 'Mirpur', 800, 'MBBS, DLO'),
  doc('x4', 'Rezwana Karim', 'Eye Care', 'Dhanmondi', 900, 'MBBS, DO'),
  doc('x5', 'Kamrul Islam', 'Cardiology', 'Chattogram', 1300, 'MBBS, MD'),
  doc('x6', 'Farzana Yasmin', 'Gynecology', 'Sylhet', 1000, 'MBBS, FCPS'),
  doc('x7', 'Shahriar Rahman', 'Neurology', 'Uttara', 1400, 'MBBS, MD'),
  doc('x8', 'Nabila Haque', 'Pediatrics', 'Mirpur', 800, 'MBBS, DCH')
]
const rows: [string, string, string, string, number, boolean, string][] = [
  ['Ace 500', 'Paracetamol', 'Square', 'OTC', 12, false, '10 tablets'],
  ['Fexo 120', 'Fexofenadine', 'Square', 'OTC', 90, false, '10 tablets'],
  ['Maxpro 20', 'Esomeprazole', 'Renata', 'Prescription', 98, true, '14 capsules'],
  ['Amdocal 5', 'Amlodipine', 'Beximco', 'Prescription', 80, true, '10 tablets'],
  ['Comet 500', 'Metformin', 'Square', 'Prescription', 45, true, '10 tablets'],
  ['Orsaline-N', 'Oral rehydration salts', 'SMC', 'OTC', 60, false, '10 sachets'],
  ['Ceevit', 'Vitamin C', 'Square', 'Vitamins', 40, false, '10 tablets'],
  ['Calbo-D', 'Calcium and Vitamin D', 'Square', 'Vitamins', 210, false, '30 tablets'],
  ['Digital thermometer', 'Device', 'OptiPlus', 'Devices', 250, false, '1 piece'],
  ['BP monitor', 'Device', 'Omron', 'Devices', 2800, false, '1 piece']
]
export const moreMedicines: Medicine[] = rows.map(([name, generic, brand, category, price, rx, pack], i) => ({
  id: `x${i}`,
  name,
  generic,
  brand,
  category,
  price,
  stock: 80,
  prescriptionRequired: rx,
  pack,
  batch: `B26-X${i}`,
  cost: Math.round(price * 0.8),
  expiry: '2028-06-30'
}))
// adds the new demo records to data that was already saved in the browser
export const addMore = (db: Db): Db => ({
  ...db,
  doctors: [...db.doctors, ...moreDoctors.filter(n => !db.doctors.some(d => d.id === n.id))],
  medicines: [...db.medicines, ...moreMedicines.filter(n => !db.medicines.some(m => m.id === n.id))]
})
