import { useState, type FormEvent, type ReactNode } from 'react'
import { Mic, MicOff, Video, VideoOff, PhoneOff } from 'lucide-react'
import { useCure } from '../context/CureContext'

/** Simulated call: no camera, microphone or network is used. */
export default function CallRoom({
  apptId,
  peer,
  onEnd,
  children
}: {
  apptId: string
  peer: string
  onEnd: () => void
  children?: ReactNode
}) {
  const { db, user, update } = useCure()
  const [mic, setMic] = useState(true)
  const [cam, setCam] = useState(true)
  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const text = String(new FormData(e.currentTarget).get('text')).trim()
    if (text)
      update(
        d => ({ chats: [...d.chats, { id: `c${Date.now()}`, apptId, from: user!.name, text }] }),
        'Call message sent'
      )
    e.currentTarget.reset()
  }
  const toggle = 'rounded-full p-3 text-white '
  return (
    <div className={`grid items-start gap-4 ${children ? 'xl:grid-cols-2' : 'max-w-2xl'}`}>
      <div className="space-y-3">
        <div className="relative grid aspect-video place-items-center rounded-2xl bg-ink text-white">
          <p>{peer} (simulated feed)</p>
          <div className="absolute bottom-3 right-3 grid h-20 w-28 place-items-center rounded-xl bg-slate-700 text-xs">
            {cam ? 'Your camera' : 'Camera off'}
            {!mic && ', muted'}
          </div>
        </div>
        <div className="flex justify-center gap-3">
          <button
            aria-label={mic ? 'Mute' : 'Unmute'}
            className={toggle + (mic ? 'bg-slate-600' : 'bg-amber-600')}
            onClick={() => setMic(!mic)}
          >
            {mic ? <Mic /> : <MicOff />}
          </button>
          <button
            aria-label={cam ? 'Turn video off' : 'Turn video on'}
            className={toggle + (cam ? 'bg-slate-600' : 'bg-amber-600')}
            onClick={() => setCam(!cam)}
          >
            {cam ? <Video /> : <VideoOff />}
          </button>
          <button aria-label="End call" className={toggle + 'bg-red-600'} onClick={onEnd}>
            <PhoneOff />
          </button>
        </div>
        <div className="panel">
          <div className="max-h-52 overflow-y-auto text-sm">
            {db.chats
              .filter(c => c.apptId === apptId)
              .map(c => (
                <p key={c.id}>
                  <b>{c.from}:</b> {c.text}
                </p>
              ))}
          </div>
          <form onSubmit={send} className="mt-2 flex gap-2">
            <input name="text" aria-label="Message" placeholder="Type a message" className="field" />
            <button className="btn">Send</button>
          </form>
        </div>
      </div>
      {children}
    </div>
  )
}
