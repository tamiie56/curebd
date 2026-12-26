import { useLocation } from 'react-router-dom'
import Footer from '../../components/Footer'

const pages: Record<string, { title: string; sections: [string, string][] }> = {
  '/privacy-policy': {
    title: 'Privacy Policy',
    sections: [
      [
        'What we store',
        'CureBD is a demo. The details you enter, such as your name, phone number and appointments, are stored only in this browser.'
      ],
      ['Sharing', 'No data is sent to a CureBD server or sold to anyone.'],
      ['Removing your data', 'Use “Reset demo data” in the Demo roles menu, or clear your browser storage.']
    ]
  },
  '/terms': {
    title: 'Terms & Condition',
    sections: [
      ['Demo service', 'Appointments, orders, test bookings and payments on this site are simulated.'],
      [
        'Medical advice',
        'The content here does not replace advice from a doctor. In an emergency, call 999.'
      ],
      ['Accuracy', 'Doctors, prices and schedules are sample information and may not be real.']
    ]
  },
  '/refund-policy': {
    title: 'Refund Policy',
    sections: [
      ['No real payments', 'This demo does not collect money, so no real refund is issued.'],
      ['Cancellations', 'You can cancel or reschedule appointments from the patient dashboard.']
    ]
  }
}

export default function Legal() {
  const { pathname } = useLocation()
  const page = pages[pathname] ?? pages['/privacy-policy']
  return (
    <>
      <main className="mx-auto min-h-[50vh] max-w-3xl space-y-6 px-4 py-10">
        <h1 className="text-3xl font-bold">{page.title}</h1>
        {page.sections.map(([heading, text]) => (
          <section key={heading} className="space-y-1">
            <h2 className="text-lg font-bold">{heading}</h2>
            <p>{text}</p>
          </section>
        ))}
      </main>
      <Footer />
    </>
  )
}
