import { Inbox } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Empty({ text, action, to }: { text: string; action: string; to: string }) {
  return (
    <div className="panel flex flex-col items-center gap-3 py-12 text-center">
      <Inbox size={32} aria-hidden className="text-slate-500" />
      <p>{text}</p>
      <Link to={to} className="btn">
        {action}
      </Link>
    </div>
  )
}
