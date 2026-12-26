import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Users } from 'lucide-react'
import { home, roleLabel, useCure } from '../context/CureContext'
import type { Role } from '../types'
const groups: [string, Role[]][] = [
  ['Management', ['ADMIN', 'RECEPTIONIST', 'ACCOUNTANT']],
  ['Medical care', ['DOCTOR', 'NURSE', 'STAFF']],
  ['Diagnostics', ['LAB_TECH', 'RADIOLOGY']],
  ['Pharmacy and delivery', ['PHARMACIST', 'DELIVERY']],
  ['Support services', ['HOUSEKEEPING', 'DIETARY', 'DRIVER', 'SECURITY']],
  ['Patient', ['PATIENT']]
]
export default function RoleSwitcher() {
  const [open, setOpen] = useState(false)
  const { user, switchRole, reset } = useCure()
  const go = useNavigate()
  const [group, setGroup] = useState<string | null>(null)
  const mine = groups.find(g => user && g[1].includes(user.role))?.[0]
  return (
    <div className="print:hidden fixed bottom-4 right-4 z-50 flex flex-col items-end gap-2">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="panel max-h-[75vh] w-60 overflow-y-auto !p-3 shadow-xl"
          >
            {groups.map(([g, roles]) => {
              const shown = (group ?? mine) === g
              return (
                <div key={g} className="border-b border-slate-200 last:border-0">
                  <button
                    onClick={() => setGroup(shown ? '' : g)}
                    data-open={shown}
                    className={`flex w-full items-center justify-between px-3 py-2.5 text-left text-sm font-bold ${g === mine ? 'text-primary' : ''}`}
                  >
                    {g}
                    <span aria-hidden>{shown ? '−' : '+'}</span>
                  </button>
                  {shown && (
                    <div className="pb-2 pl-3">
                      {roles.map(r => (
                        <button
                          key={r}
                          onClick={() => {
                            switchRole(r)
                            go(home[r])
                            setOpen(false)
                            setGroup(null)
                          }}
                          className={`block w-full rounded-lg px-3 py-2 text-left text-sm font-medium hover:bg-ice ${user?.role === r ? 'bg-ink text-white' : ''}`}
                        >
                          {roleLabel[r]}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
            <button
              onClick={() => {
                reset()
                go('/')
                setOpen(false)
              }}
              className="mt-2 w-full border-t pt-2 text-sm text-red-600"
            >
              Reset demo data
            </button>
          </motion.div>
        )}
      </AnimatePresence>
      <button
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="btn flex items-center gap-2 !bg-ink shadow-lg"
      >
        <Users size={16} />
        Demo roles
      </button>
    </div>
  )
}
