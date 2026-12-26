import { hospital } from './hospital'
import type { Bed, BloodBatch, BloodGroup, Db, Role, Medicine } from '../types'
import { addDays, today, SHELF_DAYS } from '../utils'
const user = (id: string, name: string, role: Role) => ({
  id,
  name,
  role,
  email: `${role.toLowerCase()}@curebd.com`,
  password: 'demo123'
})
const med = (
  id: string,
  name: string,
  generic: string,
  brand: string,
  category: string,
  price: number,
  stock: number,
  rx = false,
  pack = '10 tablets'
): Medicine => ({
  id,
  name,
  generic,
  brand,
  category,
  price,
  stock,
  prescriptionRequired: rx,
  pack,
  batch: 'B26-' + id.toUpperCase(),
  cost: Math.round(price * 0.8),
  expiry: ({ m2: '2027-02-15', m6: '2027-01-31' } as Record<string, string>)[id] ?? '2028-06-30'
})
const batch = (id: string, group: BloodGroup, units: number, age: number): BloodBatch => ({
  id,
  group,
  units,
  collected: addDays(today(), -age),
  expiry: addDays(today(), SHELF_DAYS - age)
})
const ago = (minutes: number) => new Date(Date.now() - minutes * 60000).toISOString()

const paidDate = new Date().toLocaleDateString('en-GB')
const staffIds = ['dv1', 'sg1', 'lt1', 'rd1', 'dr1', 'dt1', 'u1', 'd1', 'u3', 'u4', 'u5', 'u6', 'u7', 'u8']
// two weeks of duty, one day off a week
const roster = Object.fromEntries(
  staffIds.flatMap((id, n) =>
    Array.from({ length: 14 }, (_, i) => [
      `${addDays(today(), i)}|${id}`,
      (i + n) % 7 === 6 ? 'Off' : ['Morning', 'Evening', 'Night'][n % 3]
    ])
  )
)

export const seed: Db = {
  ...hospital,
  users: [
    user('dv1', 'Kamal Hossain', 'DRIVER'),
    user('sg1', 'Abdur Rahim', 'SECURITY'),
    user('lt1', 'Rumana Haque', 'LAB_TECH'),
    user('rd1', 'Dr. Imran Kabir', 'RADIOLOGY'),
    user('dr1', 'Sohel Rana', 'DELIVERY'),
    user('dt1', 'Mitu Das', 'DIETARY'),
    user('u1', 'Tanvir Ahmed', 'ADMIN'),
    user('d1', 'Dr. Farhana Rahman', 'DOCTOR'),
    user('u3', 'Shirin Akter', 'NURSE'),
    user('u4', 'Mahmud Hasan', 'PHARMACIST'),
    user('u5', 'Rakib Islam', 'STAFF'),
    user('p1', 'Nusrat Jahan', 'PATIENT'),
    user('u6', 'Sadia Afrin', 'RECEPTIONIST'),
    user('u7', 'Kamal Uddin', 'ACCOUNTANT'),
    user('u8', 'Rokeya Begum', 'HOUSEKEEPING')
  ],
  doctors: [
    {
      id: 'd1',
      bmdcNo: 'A-41021',
      name: 'Dr. Farhana Rahman',
      specialty: 'Cardiology',
      chamber: 'Sat–Thu, 5–9 PM, Dhanmondi',
      fee: 1200,
      rating: 4.9,
      degree: 'MBBS, FCPS',
      days: [6, 0, 1, 2, 3, 4],
      from: 17,
      to: 21
    },
    {
      id: 'd2',
      bmdcNo: 'A-41158',
      name: 'Dr. Ariful Haque',
      specialty: 'Medicine',
      chamber: 'Sat–Wed, 4–8 PM, Uttara',
      fee: 800,
      rating: 4.7,
      degree: 'MBBS, FCPS',
      days: [6, 0, 1, 2, 3],
      from: 16,
      to: 20
    },
    {
      id: 'd3',
      bmdcNo: 'A-41295',
      name: 'Dr. Sharmin Sultana',
      specialty: 'Gynecology',
      chamber: 'Sun–Thu, 6–9 PM, Mirpur',
      fee: 1000,
      rating: 4.8,
      degree: 'MBBS, FCPS',
      days: [0, 1, 2, 3, 4],
      from: 18,
      to: 21
    },
    {
      id: 'd4',
      bmdcNo: 'A-41432',
      name: 'Dr. Imran Kabir',
      specialty: 'Pediatrics',
      chamber: 'Sat–Thu, 10 AM–1 PM, Chattogram',
      fee: 700,
      rating: 4.6,
      degree: 'MBBS, DCH',
      days: [6, 0, 1, 2, 3, 4],
      from: 10,
      to: 13
    },
    {
      id: 'd5',
      bmdcNo: 'A-41569',
      name: 'Dr. Nasrin Chowdhury',
      specialty: 'Neurology',
      chamber: 'Sun–Wed, 5–8 PM, Gulshan',
      fee: 1500,
      rating: 4.8,
      degree: 'MBBS, MD',
      days: [0, 1, 2, 3],
      from: 17,
      to: 20
    },
    {
      id: 'd6',
      bmdcNo: 'A-41706',
      name: 'Dr. Sajid Karim',
      specialty: 'Orthopedics',
      chamber: 'Sat–Tue, 3–7 PM, Sylhet',
      fee: 900,
      rating: 4.6,
      degree: 'MBBS, MS',
      days: [6, 0, 1, 2],
      from: 15,
      to: 19
    },
    {
      id: 'd7',
      bmdcNo: 'A-41843',
      name: 'Dr. Tasnim Alam',
      specialty: 'Dental',
      chamber: 'Sat–Thu, 11 AM–3 PM, Banani',
      fee: 600,
      rating: 4.7,
      degree: 'BDS, FCPS',
      days: [6, 0, 1, 2, 3, 4],
      from: 11,
      to: 15
    }
  ],
  patients: [
    { id: 'p1', name: 'Nusrat Jahan', age: 29, blood: 'B+' },
    { id: 'p2', name: 'Abdul Karim', age: 61, blood: 'O+', allergies: 'Penicillin' },
    { id: 'p3', name: 'Rafiqul Islam', age: 54, blood: 'A+' }
  ],
  appointments: [
    { id: 'a1', patientId: 'p1', doctorId: 'd1', date: '2026-12-27', time: '5:30 PM', status: 'Confirmed' },
    { id: 'a2', patientId: 'p2', doctorId: 'd2', date: '2026-12-28', time: '4:15 PM', status: 'Pending' },
    {
      id: 'a3',
      patientId: 'p3',
      doctorId: 'd1',
      date: today(),
      time: '5:00 PM',
      status: 'In Consultation',
      token: 1
    },
    {
      id: 'a4',
      patientId: 'p1',
      doctorId: 'd1',
      date: today(),
      time: '6:00 PM',
      status: 'Checked-in',
      token: 2
    },
    {
      id: 'a5',
      patientId: 'p2',
      doctorId: 'd4',
      date: today(),
      time: '11:00 AM',
      status: 'Checked-in',
      token: 1
    }
  ],
  prescriptions: [
    {
      id: 'rx1',
      patientId: 'p1',
      doctorId: 'd1',
      date: '2026-12-20',
      medicines: 'Napa 500mg 1+0+1',
      advice: 'Rest, drink water'
    },
    {
      id: 'rx2',
      patientId: 'p2',
      doctorId: 'd2',
      date: '2026-12-22',
      medicines: 'Napa 500, Seclo 20',
      advice: 'Monitor blood pressure',
      items: [
        { name: 'Napa 500', dose: '1+0+1', days: 5, meal: 'After meal' },
        { name: 'Seclo 20', dose: '1+0+1', days: 7, meal: 'Before meal' }
      ]
    }
  ],
  admissions: [{ id: 'ad1', patientId: 'p2', unit: 'Cabin 204', type: 'Cabin', since: '2026-12-22' }],
  labTests: [
    { id: 'l3', patientId: 'p3', test: 'X-Ray', price: 600, status: 'Pending' },
    {
      id: 'l4',
      patientId: 'p1',
      test: 'Blood sugar',
      price: 200,
      status: 'Pending',
      home: 'House 12, Road 5, Dhanmondi'
    },
    { id: 'l1', patientId: 'p1', test: 'CBC', price: 500, status: 'Ready' },
    { id: 'l2', patientId: 'p2', test: 'Lipid profile', price: 1200, status: 'Pending' }
  ],
  medicines: [
    med('op1', 'Classic metal frame', 'Frames', 'VisionCare', 'Optical', 1500, 25, false, '1 frame'),
    med('op2', 'Blue-light glasses', 'Glasses', 'VisionCare', 'Optical', 950, 40, false, '1 pair'),
    med('op3', 'Reading glasses +2.0', 'Glasses', 'OptiPlus', 'Optical', 600, 30, false, '1 pair'),
    med('op4', 'Monthly contact lens', 'Lenses', 'OptiPlus', 'Optical', 1200, 20, true, '2 lenses'),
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
    med('m16', 'Safi', 'Herbal syrup', 'Hamdard', 'Herbal', 150, 0, false, '200 ml')
  ],
  beds: (
    [
      ['General Ward', 'Ward', 8],
      ['Cabin', 'Cabin', 6],
      ['ICU', 'ICU', 4],
      ['Emergency', 'ER', 4],
      ['NICU', 'NICU', 4],
      ['PICU', 'PICU', 4],
      ['Dialysis / Day care', 'DC', 6]
    ] as const
  ).flatMap(([type, p, n]) =>
    Array.from({ length: n }, (_, i): Bed => {
      const id = `${p} ${type === 'Cabin' ? 201 + i : i + 1}`
      return {
        id,
        type,
        status: id === 'Cabin 204' ? 'Occupied' : i === 1 ? 'Dirty' : i === 2 ? 'Reserved' : 'Available'
      }
    })
  ),
  vitals: [],
  given: [],
  notes: [],
  alerts: [],
  sales: [
    {
      id: 'SL-DEMO1',
      date: new Date().toISOString(),
      lines: [{ name: 'BP Monitor', qty: 4, price: 2850 }],
      total: 11400,
      received: 11400
    }
  ],
  calls: {},
  payments: [
    {
      id: 'PAY-DEMO1',
      at: ago(2880),
      date: addDays(today(), -2),
      patientId: 'p2',
      kind: 'ADVANCE',
      method: 'Bank',
      amount: 10000,
      by: 'Kamal Uddin',
      ref: 'Admission deposit'
    }
  ],
  approvals: [],
  shifts: [],
  passes: [],
  expenses: [
    { id: 'EX-DEMO1', date: today(), category: 'Electricity', vendor: 'DESCO', amount: 18500, status: 'DUE' },
    {
      id: 'EX-DEMO2',
      date: today(),
      category: 'Surgical supplies',
      vendor: 'Medi Supply BD',
      amount: 7200,
      status: 'PAID',
      method: 'Bank'
    }
  ],
  laundry: [
    {
      id: 'LN-DEMO1',
      item: 'Bedsheet',
      ward: 'General Ward',
      sent: 30,
      received: 18,
      damaged: 0,
      sentAt: ago(1500)
    }
  ],
  waste: [
    {
      id: 'WS-DEMO1',
      date: today(),
      ward: 'ICU',
      category: 'Yellow',
      kg: 3.5,
      handler: 'Rokeya Begum',
      at: ago(120)
    }
  ],
  transports: [
    {
      id: 'TR-DEMO1',
      kind: 'Wheelchair',
      patient: 'Abdul Karim',
      from: 'Cabin 204',
      to: 'X-ray room',
      urgent: false,
      status: 'REQUESTED',
      by: 'Shirin Akter',
      at: ago(10)
    }
  ],
  notices: [],
  chats: [],
  leaves: [],
  attendance: {},
  roster,
  salaries: {},
  trips: {},
  clearances: {},
  gateOut: {},
  fuel: [],
  parking: [],
  rounds: [],
  fluids: [],
  transfers: [],
  returns: [],
  matches: [],
  suppliers: [
    { id: 's1', company: 'Square Pharmaceuticals', contact: '01711-000111', due: 0 },
    { id: 's2', company: 'Dhaka Surgical Supply', contact: '01811-000222', due: 4500 }
  ],
  purchases: [],
  general: { Syringes: 400, Gloves: 250, 'PPE kits': 40, 'Oxygen cylinders': 12 },
  assets: [
    {
      id: 'as1',
      name: 'Ventilator 1',
      warranty: '2028-03-01',
      lastService: '2026-10-01',
      nextDue: '2027-01-01',
      status: 'WORKING'
    },
    {
      id: 'as2',
      name: 'X-Ray machine',
      warranty: '2027-06-15',
      lastService: '2026-06-10',
      nextDue: '2026-12-10',
      status: 'WORKING'
    },
    {
      id: 'as3',
      name: 'ECG machine',
      warranty: '2027-01-20',
      lastService: '2026-11-05',
      nextDue: '2027-05-05',
      status: 'WORKING'
    },
    {
      id: 'as4',
      name: 'Generator',
      warranty: '2026-08-01',
      lastService: '2026-09-12',
      nextDue: '2027-03-12',
      status: 'WORKING'
    },
    {
      id: 'as5',
      name: 'ICU air conditioner',
      warranty: '2027-09-01',
      lastService: '2026-08-20',
      nextDue: '2027-02-20',
      status: 'WORKING'
    },
    {
      id: 'as6',
      name: 'Elevator A',
      warranty: '2029-01-01',
      lastService: '2026-12-01',
      nextDue: '2027-01-01',
      status: 'WORKING'
    }
  ],
  tickets: [],
  certificates: [],
  feedback: [],
  rates: { hospital: 30, lab: 10 },
  sms: [],
  deliveries: {},
  diets: { ad1: 'Diabetic' },
  meals: {},
  cart: [],
  orders: [],
  invoices: [
    { id: 'i1', patientId: 'p1', title: 'Consultation + CBC', amount: 1700, paid: false },
    { id: 'i2', patientId: 'p3', title: 'Consultation fees', amount: 18500, paid: true, date: paidDate },
    { id: 'i3', patientId: 'p1', title: 'Lab tests', amount: 9800, paid: true, date: paidDate },
    { id: 'i4', patientId: 'p2', title: 'Admission charges', amount: 42000, paid: true, date: paidDate }
  ],
  ambulance: [
    {
      id: 'am1',
      caller: 'Abdul Karim',
      phone: '01700-000000',
      pickup: 'Mohammadpur, Dhaka',
      status: 'DISPATCHED',
      vehicleId: 'v1'
    }
  ],
  vehicles: [
    {
      id: 'v1',
      plate: 'Dhaka Metro Cha 11-2041',
      type: 'ICU Ambulance',
      driver: 'Jamal Uddin',
      phone: '01711-000001',
      status: 'ON_TRIP'
    },
    {
      id: 'v2',
      plate: 'Dhaka Metro Cha 11-3178',
      type: 'AC',
      driver: 'Sohel Rana',
      phone: '01711-000002',
      status: 'AVAILABLE'
    },
    {
      id: 'v3',
      plate: 'Dhaka Metro Cha 13-0925',
      type: 'Non-AC',
      driver: 'Babul Mia',
      phone: '01711-000003',
      status: 'AVAILABLE'
    },
    {
      id: 'v4',
      plate: 'Dhaka Metro Cha 15-4410',
      type: 'Freezer Van',
      driver: 'Kamrul Hasan',
      phone: '01711-000004',
      status: 'MAINTENANCE'
    }
  ],
  bloodStock: [
    batch('b1', 'A+', 8, 6),
    batch('b2', 'A-', 2, 12),
    batch('b3', 'B+', 5, 30),
    batch('b4', 'B+', 6, 4),
    batch('b5', 'B-', 1, 20),
    batch('b6', 'AB+', 4, 9),
    batch('b7', 'O+', 10, 3),
    batch('b8', 'O+', 2, 37),
    batch('b9', 'O-', 2, 31)
  ],
  donors: [
    { id: 'dn1', name: 'Arif Hossain', phone: '01811000001', group: 'O-' },
    { id: 'dn2', name: 'Mitu Akter', phone: '01811000002', group: 'B+' }
  ],
  bloodRequests: [
    {
      id: 'BR-DEMO1',
      patientId: 'p2',
      admissionId: 'ad1',
      patientName: 'Abdul Karim',
      phone: '01700000000',
      group: 'O+',
      units: 2,
      needBy: today(),
      reason: 'Low haemoglobin',
      status: 'PENDING',
      at: ago(40)
    }
  ],
  surgeries: [
    {
      id: 'ot1',
      patientId: 'p2',
      surgeonId: 'd6',
      anesthetist: 'Dr. Mehnaz Karim',
      room: 'OT 1',
      date: addDays(today(), 1),
      time: '10:00',
      minutes: 90,
      procedure: 'Hernia repair',
      status: 'SCHEDULED',
      checklist: ['Consent form signed']
    }
  ],
  erCases: [
    {
      id: 'er1',
      patientId: 'p3',
      complaint: 'Chest pain, sweating',
      priority: 'RED',
      arrived: ago(6),
      bp: '160/100',
      pulse: '112',
      spo2: '93',
      status: 'WAITING'
    },
    {
      id: 'er2',
      patientId: 'p1',
      complaint: 'Deep cut on left hand',
      priority: 'YELLOW',
      arrived: ago(18),
      status: 'WAITING'
    }
  ],
  logs: [],
  sessionId: null
}
