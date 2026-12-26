import { useState } from 'react'
import { useCure, uid } from '../context/CureContext'
import { QuickForm, opts } from './office'
export default function FeedbackBox({ flush = false }: { flush?: boolean }) {
  const { user, update } = useCure()
  const [sent, setSent] = useState('')
  return (
    <section className={flush ? 'mt-8 space-y-3' : 'mx-auto my-8 w-full max-w-6xl space-y-3 px-4'}>
      <h2 className="text-xl font-extrabold">Complaints and suggestions</h2>
      <QuickForm
        action="Send"
        fields={[
          ['name', 'Your name'],
          ['kind', 'Type', opts('Complaint', 'Suggestion', 'Praise')],
          ['rating', 'Rating', [5, 4, 3, 2, 1].map(n => [`${n}`, '★'.repeat(n)])],
          ['text', 'Message']
        ]}
        onSave={v => {
          const id = 'FB-' + uid().slice(-5).toUpperCase()
          update(
            d => ({
              feedback: [
                {
                  id,
                  name: v.name || user?.name || '',
                  kind: v.kind,
                  rating: +v.rating,
                  text: v.text,
                  status: 'OPEN'
                },
                ...d.feedback
              ]
            }),
            'Feedback received'
          )
          setSent(id)
        }}
      />
      {sent && (
        <p role="status" className="text-sm font-bold">
          Sent. Your ticket number is {sent}.
        </p>
      )}
    </section>
  )
}
