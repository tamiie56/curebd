import { useEffect, useState } from 'react'
import { useLang } from '../lang'
const slides = {
  en: [
    [
      'Care that reaches you, from chamber to doorstep',
      'Book a doctor, request lab tests and order medicine from one place.'
    ],
    [
      'Find the right doctor without the long queue',
      'Search by department, branch or name, then pick a time and get your token.'
    ],
    [
      'Lab tests and health packages made simple',
      'Choose your tests, send the request and keep your records together.'
    ],
    ['Your medicine, delivered to your door', 'Order from our pharmacy or upload a prescription.'],
    [
      'Emergency help when every minute counts',
      'Request an ambulance or call the national emergency number, 999.'
    ],
    ['Blood when a patient needs it', 'Check stock by group, request units or register as a donor.']
  ],
  bn: [
    [
      'চেম্বার থেকে দোরগোড়া, সেবা পৌঁছায় আপনার কাছে',
      'এক জায়গা থেকেই ডাক্তার বুক করুন, টেস্ট দিন ও ওষুধ অর্ডার করুন।'
    ],
    ['লম্বা লাইন ছাড়াই সঠিক ডাক্তার খুঁজুন', 'বিভাগ, শাখা বা নাম দিয়ে খুঁজে সময় বেছে টোকেন নিন।'],
    ['ল্যাব টেস্ট ও হেলথ প্যাকেজ এখন সহজ', 'টেস্ট বেছে অনুরোধ পাঠান, সব রিপোর্ট এক জায়গায় রাখুন।'],
    ['আপনার ওষুধ পৌঁছে যাবে দরজায়', 'ফার্মেসি থেকে অর্ডার করুন বা প্রেসক্রিপশন আপলোড করুন।'],
    ['জরুরি মুহূর্তে দ্রুত সাহায্য', 'অ্যাম্বুলেন্স ডাকুন অথবা ৯৯৯ নম্বরে কল করুন।'],
    ['রোগীর প্রয়োজনে রক্ত', 'গ্রুপ অনুযায়ী মজুত দেখুন, অনুরোধ করুন বা রক্তদাতা হোন।']
  ]
}
export default function HeroText() {
  const { lang } = useLang()
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  useEffect(() => {
    if (paused || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = setInterval(() => setI(n => (n + 1) % slides.en.length), 3000)
    return () => clearInterval(timer)
  }, [paused])
  const list = slides[lang === 'bn' ? 'bn' : 'en']
  // all slides share one grid cell, so the search box below never jumps
  return (
    <div
      className="grid max-w-3xl"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {list.map(([title, text], n) => (
        <div
          key={title}
          aria-hidden={n !== i}
          className={`col-start-1 row-start-1 transition duration-700 ${n === i ? '' : 'invisible translate-y-3 opacity-0'}`}
        >
          {n === i ? (
            <h1 className="text-5xl font-semibold leading-tight md:text-[4.25rem]">{title}</h1>
          ) : (
            <p className="text-5xl font-semibold leading-tight md:text-[4.25rem]">{title}</p>
          )}
          <p className="mt-4 max-w-3xl text-xl text-white/85 md:text-2xl">{text}</p>
        </div>
      ))}
    </div>
  )
}
