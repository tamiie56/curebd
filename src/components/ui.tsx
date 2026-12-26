import { Link } from 'react-router-dom'
export const Logo = () => (
  <Link to="/" className="flex items-center gap-2 text-xl font-extrabold">
    <img src="/logo.svg" alt="" className="h-9 w-9 rounded-lg" />
    CureBD
  </Link>
)
export const tk = (n: number) => '৳' + n.toLocaleString('en-BD')
export function Board({
  title,
  stats,
  head,
  rows
}: {
  title: string
  stats: [string, string | number][]
  head: string[]
  rows: (string | number)[][]
}) {
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold">{title}</h1>
      <dl className="panel flex flex-wrap gap-x-12 gap-y-4">
        {stats.map(([k, v]) => (
          <div key={k}>
            <dt className="text-sm text-slate-500">{k}</dt>
            <dd className="text-2xl font-bold">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="panel overflow-x-auto">
        <table className="w-full whitespace-nowrap text-left text-sm">
          <thead>
            <tr>
              {head.map(h => (
                <th key={h} className="pb-3 pr-6 text-slate-500">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className="border-t border-slate-100">
                {r.map((c, j) => (
                  <td key={j} className="py-3 pr-6">
                    {c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <p className="py-4 text-slate-500">No records yet.</p>}
      </div>
    </div>
  )
}
