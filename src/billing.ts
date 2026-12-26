import { uid } from './context/CureContext'
import type { Db, Invoice, PayMethod, Payment } from './types'
import { today } from './utils'

export const PAY_METHODS: PayMethod[] = ['Cash', 'bKash', 'Nagad', 'Card', 'Bank']
const sum = <T>(list: T[], f: (x: T) => number) => list.reduce((s, x) => s + f(x), 0)

/** Money paid on one invoice (cash, mobile, card, bank or deposit), less refunds. */
export const paidOn = (d: Db, id: string) =>
  sum(
    d.payments.filter(p => p.invoiceId === id),
    p => (p.kind === 'REFUND' ? -p.amount : p.amount)
  )
export const netOf = (i: Invoice) => i.amount - (i.discount ?? 0)
export const dueOf = (d: Db, i: Invoice) => (i.paid ? 0 : Math.max(0, netOf(i) - paidOn(d, i.id)))
/** Collected on an invoice. Invoices marked paid before payments were recorded count in full. */
export const collected = (d: Db, i: Invoice) =>
  d.payments.some(p => p.invoiceId === i.id) ? paidOn(d, i.id) : i.paid ? netOf(i) : 0
export const advanceOf = (d: Db, patientId: string) =>
  sum(
    d.payments.filter(p => p.patientId === patientId),
    p =>
      p.kind === 'ADVANCE'
        ? p.amount
        : p.kind === 'ADJUST' || (p.kind === 'REFUND' && !p.invoiceId)
          ? -p.amount
          : 0
  )
export const openShift = (d: Db) => d.shifts.find(s => !s.closedAt)

const entry = (d: Db, p: Omit<Payment, 'id' | 'at' | 'date' | 'shiftId'>): Payment => ({
  ...p,
  id: 'PAY-' + uid().slice(-6).toUpperCase(),
  at: new Date().toISOString(),
  date: today(),
  shiftId: openShift(d)?.id
})
/** Marks invoices paid once payments and discount cover them. */
const settle = (invoices: Invoice[], payments: Payment[], id: string) =>
  invoices.map(i => {
    if (i.id !== id) return i
    const paid = sum(
      payments.filter(p => p.invoiceId === id),
      p => (p.kind === 'REFUND' ? -p.amount : p.amount)
    )
    return { ...i, paid: paid >= netOf(i) }
  })

export type Split = Partial<Record<PayMethod, { amount: number; ref?: string }>>
/** Takes a split payment on one invoice. Changes nothing if it is empty or more than the due. */
export function collect(d: Db, invoiceId: string, split: Split, by: string): Partial<Db> {
  const inv = d.invoices.find(i => i.id === invoiceId)
  const parts = PAY_METHODS.flatMap(m => ((split[m]?.amount ?? 0) > 0 ? [{ method: m, ...split[m]! }] : []))
  const total = sum(parts, p => p.amount)
  if (!inv || !total || total > dueOf(d, inv)) return {}
  const payments = [
    ...d.payments,
    ...parts.map(p => entry(d, { ...p, patientId: inv.patientId, invoiceId, kind: 'PAYMENT', by }))
  ]
  return { payments, invoices: settle(d.invoices, payments, invoiceId) }
}
export function takeAdvance(
  d: Db,
  patientId: string,
  amount: number,
  method: PayMethod,
  ref: string,
  by: string
): Partial<Db> {
  return amount > 0
    ? { payments: [...d.payments, entry(d, { patientId, kind: 'ADVANCE', method, amount, ref, by })] }
    : {}
}
/** Pays an invoice from the patient's deposit, as far as the deposit goes. */
export function adjustAdvance(d: Db, invoiceId: string, by: string): Partial<Db> {
  const inv = d.invoices.find(i => i.id === invoiceId)
  // deposit already asked back as a refund is not available to spend
  const amount = inv ? Math.min(dueOf(d, inv), approvable(d, 'REFUND', inv.patientId)) : 0
  if (!inv || amount <= 0) return {}
  const payments = [
    ...d.payments,
    entry(d, { patientId: inv.patientId, invoiceId, kind: 'ADJUST', method: 'Advance', amount, by })
  ]
  return { payments, invoices: settle(d.invoices, payments, invoiceId) }
}
/** The most that can still be discounted or refunded, counting requests already waiting. */
export function approvable(
  d: Db,
  type: 'DISCOUNT' | 'REFUND',
  patientId: string,
  invoiceId?: string,
  skip?: string
) {
  const inv = d.invoices.find(i => i.id === invoiceId)
  const waiting = sum(
    d.approvals.filter(
      a =>
        a.id !== skip &&
        a.type === type &&
        a.invoiceId === invoiceId &&
        a.patientId === patientId &&
        (a.status === 'PENDING' || (type === 'REFUND' && a.status === 'APPROVED'))
    ),
    a => a.amount
  )
  const base =
    type === 'DISCOUNT' ? (inv ? dueOf(d, inv) : 0) : inv ? collected(d, inv) : advanceOf(d, patientId)
  return Math.max(0, base - waiting)
}
export function decideApproval(d: Db, id: string, approve: boolean, by: string): Partial<Db> {
  const r = d.approvals.find(a => a.id === id)
  if (r?.status !== 'PENDING' || (approve && r.amount > approvable(d, r.type, r.patientId, r.invoiceId, id)))
    return {}
  const approvals = d.approvals.map(a =>
    a.id === id ? { ...a, status: approve ? ('APPROVED' as const) : ('REJECTED' as const), decidedBy: by } : a
  )
  if (!approve || r.type !== 'DISCOUNT') return { approvals }
  const discounted = d.invoices.map(i =>
    i.id === r.invoiceId ? { ...i, discount: (i.discount ?? 0) + r.amount } : i
  )
  return { approvals, invoices: settle(discounted, d.payments, r.invoiceId!) }
}
/** Hands an approved refund to the patient. */
export function payRefund(d: Db, id: string, method: PayMethod, by: string): Partial<Db> {
  const r = d.approvals.find(a => a.id === id)
  if (
    r?.type !== 'REFUND' ||
    r.status !== 'APPROVED' ||
    r.amount > approvable(d, 'REFUND', r.patientId, r.invoiceId, id)
  )
    return {}
  const inv = d.invoices.find(i => i.id === r.invoiceId)
  // money refunded on an invoice is no longer owed, so it is written off as a discount too
  const invoices = inv
    ? d.invoices.map(i => (i.id === inv.id ? { ...i, discount: (i.discount ?? 0) + r.amount } : i))
    : d.invoices
  const legacy =
    inv && !d.payments.some(p => p.invoiceId === inv.id)
      ? [
          entry(d, {
            patientId: inv.patientId,
            invoiceId: inv.id,
            kind: 'PAYMENT' as const,
            method: 'Cash' as const,
            amount: netOf(inv),
            by,
            ref: 'Recorded earlier'
          })
        ].map(p => ({ ...p, shiftId: undefined, date: isoOf(inv.date) }))
      : []
  return {
    invoices,
    payments: [
      ...d.payments,
      ...legacy,
      entry(d, {
        patientId: r.patientId,
        invoiceId: r.invoiceId,
        kind: 'REFUND',
        method,
        amount: r.amount,
        by,
        ref: r.reason
      })
    ],
    approvals: d.approvals.map(a => (a.id === id ? { ...a, status: 'PAID_OUT' as const } : a))
  }
}
/** 'dd/mm/yyyy', the format invoices and orders are saved in, to 'yyyy-mm-dd'. */
export const isoOf = (date?: string) => date?.split('/').reverse().join('-') ?? ''

/** Drawer and method totals for one shift. */
export function shiftTotals(d: Db, shiftId: string) {
  const money = d.payments.filter(p => p.shiftId === shiftId && p.kind !== 'ADJUST')
  const byMethod = PAY_METHODS.map(
    m =>
      [
        m,
        sum(
          money.filter(p => p.method === m),
          p => (p.kind === 'REFUND' ? -p.amount : p.amount)
        )
      ] as const
  )
  const cashIn = sum(
    money.filter(p => p.method === 'Cash' && p.kind !== 'REFUND'),
    p => p.amount
  )
  const refunds = sum(
    money.filter(p => p.method === 'Cash' && p.kind === 'REFUND'),
    p => p.amount
  )
  const expenses = sum(
    d.expenses.filter(e => e.shiftId === shiftId),
    e => e.amount
  )
  const opening = d.shifts.find(s => s.id === shiftId)?.opening ?? 0
  return { byMethod, cashIn, refunds, expenses, opening, expected: opening + cashIn - refunds - expenses }
}
