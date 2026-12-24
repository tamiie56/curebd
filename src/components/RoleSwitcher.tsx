import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Users } from 'lucide-react'
import { home, roleLabel, useCure } from '../context/CureContext'
import type { Role } from '../types'
export default function RoleSwitcher() {
  const [open, setOpen] = useState(false)
  const { user, switchRole, reset } = useCure()
  const go = useNavigate()
  return <div className="print:hidden fixed bottom-4 right-4 z-50 flex flex-col items-end gap-2">
    <AnimatePresence>{open && <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }} className="panel max-h-[75vh] w-60 overflow-y-auto !p-3 shadow-xl">
      {(Object.keys(home) as Role[]).map(r => <button key={r} onClick={() => { switchRole(r); go(home[r]); setOpen(false) }}
        className={`block w-full rounded-lg px-3 py-2 text-left text-sm font-medium hover:bg-ice ${user?.role === r ? 'bg-primary/10 text-primary' : ''}`}>{roleLabel[r]}</button>)}
      <button onClick={() => { reset(); go('/'); setOpen(false) }} className="mt-2 w-full border-t pt-2 text-sm text-red-600">Reset demo data</button>
    </motion.div>}</AnimatePresence>
    <button onClick={() => setOpen(!open)} aria-expanded={open} className="btn flex items-center gap-2 !bg-ink shadow-lg"><Users size={16} />Demo roles</button>
  </div>
}
