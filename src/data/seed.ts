import type { Bed, Db, Role, Medicine } from '../types'
const user = (id: string, name: string, role: Role) => ({ id, name, role, email: `${role.toLowerCase()}@curebd.com`, password: 'demo123' })
const med = (id: string, name: string, generic: string, brand: string, category: string, price: number, stock: number, rx = false, pack = '10 tablets'): Medicine =>
  ({ id, name, generic, brand, category, price, stock, prescriptionRequired: rx, pack, batch: 'B26-' + id.toUpperCase(), cost: Math.round(price * 0.8),
    expiry: ({ m2: '2027-02-15', m6: '2027-01-31' } as Record<string, string>)[id] ?? '2028-06-30' })
export const seed: Db = {
  users: [user('u1', 'Tanvir Ahmed', 'ADMIN'), user('d1', 'Dr. Farhana Rahman', 'DOCTOR'), user('u3', 'Shirin Akter', 'NURSE'),
    user('u4', 'Mahmud Hasan', 'PHARMACIST'), user('u5', 'Rakib Islam', 'STAFF'), user('p1', 'Nusrat Jahan', 'PATIENT')],
  doctors: [
    { id: 'd1', name: 'Dr. Farhana Rahman', specialty: 'Cardiology', chamber: 'Sat–Thu, 5–9 PM, Dhanmondi', fee: 1200, rating: 4.9, degree: 'MBBS, FCPS', days: [6, 0, 1, 2, 3, 4], from: 17, to: 21 },
    { id: 'd2', name: 'Dr. Ariful Haque', specialty: 'Medicine', chamber: 'Sat–Wed, 4–8 PM, Uttara', fee: 800, rating: 4.7, degree: 'MBBS, FCPS', days: [6, 0, 1, 2, 3], from: 16, to: 20 },
    { id: 'd3', name: 'Dr. Sharmin Sultana', specialty: 'Gynecology', chamber: 'Sun–Thu, 6–9 PM, Mirpur', fee: 1000, rating: 4.8, degree: 'MBBS, FCPS', days: [0, 1, 2, 3, 4], from: 18, to: 21 },
    { id: 'd4', name: 'Dr. Imran Kabir', specialty: 'Pediatrics', chamber: 'Sat–Thu, 10 AM–1 PM, Chattogram', fee: 700, rating: 4.6, degree: 'MBBS, DCH', days: [6, 0, 1, 2, 3, 4], from: 10, to: 13 },
    { id: 'd5', name: 'Dr. Nasrin Chowdhury', specialty: 'Neurology', chamber: 'Sun–Wed, 5–8 PM, Gulshan', fee: 1500, rating: 4.8, degree: 'MBBS, MD', days: [0, 1, 2, 3], from: 17, to: 20 },
    { id: 'd6', name: 'Dr. Sajid Karim', specialty: 'Orthopedics', chamber: 'Sat–Tue, 3–7 PM, Sylhet', fee: 900, rating: 4.6, degree: 'MBBS, MS', days: [6, 0, 1, 2], from: 15, to: 19 },
    { id: 'd7', name: 'Dr. Tasnim Alam', specialty: 'Dental', chamber: 'Sat–Thu, 11 AM–3 PM, Banani', fee: 600, rating: 4.7, degree: 'BDS, FCPS', days: [6, 0, 1, 2, 3, 4], from: 11, to: 15 }],
  patients: [{ id: 'p1', name: 'Nusrat Jahan', age: 29, blood: 'B+' }, { id: 'p2', name: 'Abdul Karim', age: 61, blood: 'O+', allergies: 'Penicillin' }],
  appointments: [{ id: 'a1', patientId: 'p1', doctorId: 'd1', date: '2026-12-27', time: '5:30 PM', status: 'Confirmed' },
    { id: 'a2', patientId: 'p2', doctorId: 'd2', date: '2026-12-28', time: '4:15 PM', status: 'Pending' }],
  prescriptions: [{ id: 'rx1', patientId: 'p1', doctorId: 'd1', date: '2026-12-20', medicines: 'Napa 500mg 1+0+1', advice: 'Rest, drink water' },
    { id: 'rx2', patientId: 'p2', doctorId: 'd2', date: '2026-12-22', medicines: 'Napa 500, Seclo 20', advice: 'Monitor blood pressure', items: [{ name: 'Napa 500', dose: '1+0+1', days: 5, meal: 'After meal' }, { name: 'Seclo 20', dose: '1+0+1', days: 7, meal: 'Before meal' }] }],
  admissions: [{ id: 'ad1', patientId: 'p2', unit: 'Cabin 204', type: 'Cabin', since: '2026-12-22' }],
  labTests: [{ id: 'l1', patientId: 'p1', test: 'CBC', price: 500, status: 'Ready' }, { id: 'l2', patientId: 'p2', test: 'Lipid profile', price: 1200, status: 'Pending' }],
  medicines: [
    med('m1', 'Napa 500', 'Paracetamol', 'Beximco', 'OTC', 12, 500),
    med('m2', 'Seclo 20', 'Omeprazole', 'Square', 'OTC', 70, 240),
    med('m3', 'Monas 10', 'Montelukast', 'Acme', 'Prescription', 175, 90, true),
    med('m4', 'Zimax 500', 'Azithromycin', 'Square', 'Prescription', 210, 60, true),
    med('m5', 'Fexo 120', 'Fexofenadine', 'Square', 'OTC', 90, 150),
    med('m6', 'Losectil 20', 'Omeprazole', 'Incepta', 'OTC', 60, 8),
    med('m7', 'Meril Baby Lotion', 'Moisturising lotion', 'Square', 'Baby Care', 180, 40, false, '100 ml'),
    med('m8', 'Supermom Diaper M', 'Baby diaper', 'Square', 'Baby Care', 650, 25, false, '32 pieces'),
    med('m9', 'Sunscreen SPF 50', 'Sun protection', 'Square', 'Personal Care', 450, 30, false, '50 ml'),
    med('m10', 'Antiseptic Hand Rub', 'Isopropyl alcohol', 'ACI', 'Personal Care', 120, 80, false, '200 ml'),
    med('m11', 'Digital Thermometer', 'Thermometer', 'Omron', 'Devices', 350, 15, false, '1 unit'),
    med('m12', 'BP Monitor', 'Blood pressure monitor', 'Omron', 'Devices', 2850, 9, false, '1 unit'),
    med('m13', 'Ceevit 250', 'Vitamin C', 'Square', 'Vitamins', 19, 300, false, '10 tablets'),
    med('m14', 'Calbo-D', 'Calcium + Vitamin D3', 'Square', 'Vitamins', 240, 120, false, '30 tablets'),
    med('m15', 'Isabgol Husk', 'Psyllium husk', 'Hamdard', 'Herbal', 160, 50, false, '100 g'),
    med('m16', 'Safi', 'Herbal syrup', 'Hamdard', 'Herbal', 150, 0, false, '200 ml')],
  beds: ([['General Ward', 'Ward', 8], ['Cabin', 'Cabin', 6], ['ICU', 'ICU', 4], ['Emergency', 'ER', 4]] as const).flatMap(([type, p, n]) =>
    Array.from({ length: n }, (_, i): Bed => { const id = `${p} ${type === 'Cabin' ? 201 + i : i + 1}`; return { id, type, status: id === 'Cabin 204' ? 'Occupied' : i === 1 ? 'Cleaning' : i === 2 ? 'Reserved' : 'Available' } })),
  vitals: [], given: [], notes: [], alerts: [],
  sales: [],
  cart: [], orders: [], invoices: [{ id: 'i1', patientId: 'p1', title: 'Consultation + CBC', amount: 1700, paid: false }],
  ambulance: [{ id: 'am1', caller: 'Abdul Karim', phone: '01700-000000', pickup: 'Mohammadpur, Dhaka', status: 'Dispatched' }],
  logs: [], sessionId: null,
}
