import { uid } from '../../../context/CureContext'
export const entry = (ref: string, by: string, data: Record<string, string> = {}) => ({
  id: uid(),
  at: new Date().toLocaleString('en-GB'),
  by,
  ref,
  data
})
