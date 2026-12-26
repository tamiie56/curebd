import { useCure } from '../context/CureContext'
import { type Notice } from '../data/hospital'
import { id, read, Field } from './common'

export default function AdminExtras({ path }: { path: string }) {
  const { db, update } = useCure()
  const n = db.noticeBanner
  const set = (p: Partial<Notice>) =>
    update(d => ({ noticeBanner: { ...d.noticeBanner, ...p } }), 'Notice banner updated')
  if (path === '/admin/settings')
    return (
      <section className="panel mt-4 space-y-3">
        <h2 className="font-bold">Urgent notice banner</h2>
        <label className="flex gap-2">
          <input type="checkbox" checked={n.enabled} onChange={e => set({ enabled: e.target.checked })} />
          Show on website
        </label>
        <input
          aria-label="Notice text"
          className="field"
          value={n.text}
          onChange={e => set({ text: e.target.value })}
        />
        <select
          aria-label="Notice type"
          className="field !w-40"
          value={n.type}
          onChange={e => set({ type: e.target.value as Notice['type'] })}
        >
          {['info', 'warning', 'promo'].map(t => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </section>
    )
  if (path !== '/admin' && path !== '/receptionist') return null
  return (
    <div className="mt-4 space-y-4">
      <section className="panel">
        <h2 className="font-bold">Counseling callback queue</h2>
        {!db.callbacks.filter(c => !c.done).length && <p>No pending requests.</p>}
        {db.callbacks
          .filter(c => !c.done)
          .map(c => (
            <p key={c.id} className="flex items-center justify-between gap-2 border-t py-2">
              <span>
                <b>{c.name}</b>, {c.phone}: {c.about}
              </span>
              <button
                className="btn"
                onClick={() =>
                  update(
                    d => ({ callbacks: d.callbacks.map(x => (x.id === c.id ? { ...x, done: true } : x)) }),
                    'Callback done'
                  )
                }
              >
                Called
              </button>
            </p>
          ))}
      </section>
      {path === '/admin' && (
        <>
          <section className="panel space-y-3">
            <h2 className="font-bold">Branches</h2>
            {db.branches.map(b => (
              <div key={b.id} className="grid gap-2 md:grid-cols-5">
                {(['name', 'address', 'hotline', 'services'] as const).map(k => (
                  <input
                    key={k}
                    aria-label={`${b.name} ${k}`}
                    placeholder={k}
                    className="field"
                    value={b[k]}
                    onChange={e =>
                      update(
                        d => ({
                          branches: d.branches.map(x => (x.id === b.id ? { ...x, [k]: e.target.value } : x))
                        }),
                        'Branch updated'
                      )
                    }
                  />
                ))}
                <button
                  className="btn !bg-red-700"
                  onClick={() =>
                    update(d => ({ branches: d.branches.filter(x => x.id !== b.id) }), 'Branch removed')
                  }
                >
                  Delete
                </button>
              </div>
            ))}
            <button
              className="btn"
              onClick={() =>
                update(
                  d => ({
                    branches: [
                      ...d.branches,
                      { id: id(), name: 'New branch', address: '', hotline: '', services: '' }
                    ]
                  }),
                  'Branch added'
                )
              }
            >
              Add branch
            </button>
          </section>
          <section className="panel space-y-3">
            <h2 className="font-bold">News articles</h2>
            <form
              className="grid gap-2 md:grid-cols-4"
              onSubmit={e => {
                const v = read(e)
                update(
                  d => ({
                    articles: [
                      {
                        id: id(),
                        title: v.title,
                        type: v.type,
                        body: v.body,
                        date: new Date().toISOString().slice(0, 10)
                      },
                      ...d.articles
                    ]
                  }),
                  'Article added'
                )
              }}
            >
              <Field name="title" label="Title" />
              <Field name="type" label="Type (News / Health tip)" />
              <Field name="body" label="Text" />
              <button className="btn self-end">Add</button>
            </form>
            {db.articles.map(a => (
              <p key={a.id} className="flex justify-between border-t pt-2">
                {a.title}
                <button
                  className="btn !bg-red-700"
                  onClick={() =>
                    update(d => ({ articles: d.articles.filter(x => x.id !== a.id) }), 'Article deleted')
                  }
                >
                  Delete
                </button>
              </p>
            ))}
          </section>
        </>
      )}
    </div>
  )
}
