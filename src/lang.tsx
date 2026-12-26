import { useSyncExternalStore } from 'react'
const bn: Record<string, string> = {
  Home: 'হোম',
  Doctors: 'ডাক্তার',
  Departments: 'বিভাগ',
  'Lab Tests': 'ল্যাব টেস্ট',
  Pharmacy: 'ফার্মেসি',
  'Blood Bank': 'ব্লাড ব্যাংক',
  About: 'আমাদের সম্পর্কে',
  'Sign In': 'সাইন ইন',
  Book: 'বুক',
  Appointment: 'অ্যাপয়েন্টমেন্ট',
  'Care that reaches you, from chamber to doorstep': 'চেম্বার থেকে দোরগোড়ায়, সেবা পৌঁছায় আপনার কাছে',
  'Search doctor, specialty or medicine': 'ডাক্তার, বিভাগ বা ওষুধ খুঁজুন',
  'Book a Doctor': 'ডাক্তার দেখান',
  'Order Medicine': 'ওষুধ অর্ডার করুন',
  'Book Now': 'বুক করুন',
  'Departments and services': 'বিভাগ ও সেবাসমূহ',
  'Featured doctors': 'নির্বাচিত ডাক্তার',
  'Lab test packages': 'ল্যাব টেস্ট প্যাকেজ',
  'Medicine at your door': 'আপনার দরজায় ওষুধ',
  'Search by brand or generic name': 'ব্র্যান্ড বা জেনেরিক নামে খুঁজুন',
  Overview: 'সারসংক্ষেপ',
  Appointments: 'অ্যাপয়েন্টমেন্ট',
  Records: 'রেকর্ড',
  Orders: 'অর্ডার',
  Profile: 'প্রোফাইল',
  'Hello,': 'স্বাগতম,'
}
const subscribers = new Set<() => void>()
const read = () => {
  try {
    return localStorage.getItem('curebd-lang') ?? 'en'
  } catch {
    return 'en'
  }
}
let lang = read()
const set = (l: string) => {
  lang = l
  try {
    localStorage.setItem('curebd-lang', l)
  } catch {
    /* blocked */
  }
  subscribers.forEach(f => f())
}
export function useLang() {
  const now = useSyncExternalStore(
    f => {
      subscribers.add(f)
      return () => {
        subscribers.delete(f)
      }
    },
    () => lang
  )
  return { lang: now, t: (s: string) => (now === 'bn' ? (bn[s] ?? s) : s) }
}
export function LangToggle() {
  const { lang: now } = useLang()
  return (
    <div className="flex overflow-hidden rounded-full border text-xs font-bold">
      {[
        ['en', 'EN'],
        ['bn', 'বাং']
      ].map(([k, label]) => (
        <button
          key={k}
          aria-pressed={now === k}
          onClick={() => set(k)}
          className={`px-2 py-1 ${now === k ? 'bg-primary text-white' : ''}`}
        >
          {label}
        </button>
      ))}
    </div>
  )
}
