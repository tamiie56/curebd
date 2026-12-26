import type { Medicine } from '../../../types'
import { today } from '../../../utils'
export const isLow = (m: Medicine) => m.stock < 20
export const expiry = (m: Medicine) =>
  m.expiry < today()
    ? 'Expired'
    : Date.parse(m.expiry) - Date.parse(today()) <= 90 * 864e5
      ? 'Expiring soon'
      : ''
