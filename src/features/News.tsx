import { useState } from 'react'
import { useCure } from '../context/CureContext'
import { Page } from './common'

export default function News() {
  const { db } = useCure()
  const [open, setOpen] = useState('')
  return (
    <Page title="News and health magazine">
      {db.articles.map(a => (
        <article key={a.id} className="panel">
          <p className="text-sm text-slate-600">
            {a.type}, {a.date}
          </p>
          <h2 className="text-xl font-bold">{a.title}</h2>
          {open === a.id && <p className="my-3 whitespace-pre-line">{a.body}</p>}
          <button className="btn mt-2" onClick={() => setOpen(open === a.id ? '' : a.id)}>
            {open === a.id ? 'Close' : 'Read'}
          </button>
        </article>
      ))}
    </Page>
  )
}
