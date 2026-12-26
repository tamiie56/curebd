import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { MessageCircleQuestion, X } from 'lucide-react'
import { useCure } from '../context/CureContext'

interface Answer {
  q: string
  words: string
  a: string
  link?: [string, string]
}

export default function HelpWidget() {
  const { db, user } = useCure()
  const [open, setOpen] = useState(false)
  const [chat, setChat] = useState<{ q: string; a: Answer }[]>([])
  const cardio = db.doctors.find(d => d.specialty === 'Cardiology')
  // checked in order, so emergencies win over everything else
  const faqs: Answer[] = [
    {
      q: 'Emergency Number',
      words: 'emergency ambulance chest pain breath bleeding unconscious stroke accident',
      a: 'Call 999 now. For chest pain, trouble breathing, heavy bleeding or fainting, do not wait for a chat reply. You can also use the Emergency Ambulance button on the home page.',
      link: ['Home page', '/']
    },
    {
      q: 'Find a Cardiologist',
      words: 'cardio heart pressure',
      a: cardio ? `${cardio.name}: ${cardio.chamber}.` : 'See our doctors list.',
      link: ['Book appointment', cardio ? `/book-appointment?doctor=${cardio.id}` : '/book-appointment']
    },
    {
      q: 'Track Medicine Order',
      words: 'order track delivery',
      a: 'Your order status is under Orders in your patient panel.',
      link: user?.role === 'PATIENT' ? ['My orders', '/patient/orders'] : ['Sign in', '/auth']
    },
    {
      q: 'Lab Test Timing',
      words: 'lab test timing report sample',
      a: 'Demo timing: samples 8 AM to 8 PM. Confirm with the hospital before visiting.',
      link: ['Lab tests', '/lab-tests']
    },
    {
      q: 'Book a doctor',
      words: 'doctor appointment fever cough pain',
      a: 'Choose a department and a free slot. A Medicine doctor is a good start if you are unsure.',
      link: ['Book appointment', '/book-appointment']
    }
  ]
  const ask = (text: string) =>
    setChat(c =>
      [
        ...c,
        {
          q: text,
          a: faqs.find(f => f.q === text) ??
            faqs.find(f => f.words.split(' ').some(w => text.toLowerCase().includes(w))) ?? {
              q: '',
              words: '',
              a: 'I can only answer the topics below. For medical advice, please see a doctor.'
            }
        }
      ].slice(-4)
    )
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const t = String(new FormData(e.currentTarget).get('q')).trim()
    if (t) ask(t)
    e.currentTarget.reset()
  }
  return (
    <div className="fixed bottom-4 left-4 z-50 print:hidden">
      {open && (
        <div className="panel mb-2 w-[min(20rem,calc(100vw-2rem))] space-y-2 text-sm shadow-xl">
          <div className="flex justify-between">
            <b>Quick help</b>
            <button aria-label="Close help" onClick={() => setOpen(false)}>
              <X size={16} />
            </button>
          </div>
          <p className="text-slate-500">Automated demo, not medical advice.</p>
          <div className="max-h-52 space-y-2 overflow-y-auto" aria-live="polite">
            {chat.map((m, i) => (
              <div key={i}>
                <p className="text-right font-bold">{m.q}</p>
                <p className="rounded-xl bg-ice p-2">
                  {m.a.a}
                  {m.a.link && (
                    <Link
                      className="block font-bold text-primary"
                      to={m.a.link[1]}
                      onClick={() => setOpen(false)}
                    >
                      {m.a.link[0]}
                    </Link>
                  )}
                </p>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-1">
            {faqs.slice(0, 4).map(f => (
              <button key={f.q} className="rounded-full border px-2 py-1 text-xs" onClick={() => ask(f.q)}>
                {f.q}
              </button>
            ))}
          </div>
          <form onSubmit={submit} className="flex gap-2">
            <input name="q" aria-label="Your question" placeholder="Type a question" className="field" />
            <button className="btn">Ask</button>
          </form>
        </div>
      )}
      <button
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="btn flex items-center gap-2 !bg-accent !text-ink shadow-lg"
      >
        <MessageCircleQuestion size={18} />
        Help
      </button>
    </div>
  )
}
