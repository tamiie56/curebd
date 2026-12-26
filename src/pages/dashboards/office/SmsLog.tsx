import Empty from '../../../components/Empty'
import { useCure } from '../../../context/CureContext'
export default function SmsLog() {
  const { db } = useCure()
  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-extrabold">SMS and alerts log</h1>
      <p className="text-sm text-slate-500">Simulated only. No message leaves this browser.</p>
      {!db.sms.length && (
        <Empty
          text="No messages yet. Book an appointment or publish a lab report to see one."
          action="Book an appointment"
          to="/book-appointment"
        />
      )}
      {db.sms.map(m => (
        <div key={m.id} className="panel text-sm">
          <p className="font-bold">
            {m.channel} to {m.to}, {m.phone}
          </p>
          <p>{m.text}</p>
          <p className="text-slate-500">{m.at}</p>
        </div>
      ))}
    </div>
  )
}
