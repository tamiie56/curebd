import { useLang } from '../../lang'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Search, ShoppingCart, Upload, X } from 'lucide-react'
import { today } from '../../utils'
import { useCure } from '../../context/CureContext'
import { tk } from '../../components/ui'
import CartItems, { useCart } from '../../components/CartItems'
import PrescriptionModal from '../../components/PrescriptionModal'
const cats = ['All', 'Prescription', 'OTC', 'Baby Care', 'Personal Care', 'Devices', 'Vitamins', 'Herbal']
export default function Pharmacy() {
  const { t } = useLang()
  const { db, addToCart } = useCure()
  const { count, subtotal } = useCart()
  const [q, setQ] = useState(useSearchParams()[0].get('q') ?? '')
  const [cat, setCat] = useState('All')
  const [optical, setOptical] = useState(false)
  const [drawer, setDrawer] = useState(false)
  const [rx, setRx] = useState(false)
  const term = q.trim().toLowerCase()
  const list = db.medicines.filter(m => m.expiry >= today() && (m.category === 'Optical') === optical && (cat === 'All' || (optical ? m.generic === cat : cat === 'Prescription' ? m.prescriptionRequired : m.category === cat)) && `${m.name} ${m.generic}`.toLowerCase().includes(term))
  return <main className="mx-auto max-w-6xl px-4 py-6 pb-24">
    <div className="flex items-center gap-3"><div className="relative flex-1"><Search size={18} className="absolute left-4 top-3.5 text-slate-400" />
      <input className="field !rounded-full !pl-11" aria-label="Search medicine" placeholder={t('Search by brand or generic name')} value={q} onChange={e => setQ(e.target.value)} /></div>
      <button onClick={() => setDrawer(true)} aria-label={`Open cart, ${count} items`} className="relative rounded-full bg-white p-3"><ShoppingCart />{count > 0 && <span className="absolute -right-1 -top-1 rounded-full bg-accent px-1.5 text-xs font-bold text-white">{count}</span>}</button></div>
    <div className="mt-4 flex gap-6 border-b">{['Medicines', 'Optical / Eye-care store'].map((label, i) => <button key={label} aria-pressed={optical === !!i} onClick={() => { setOptical(!!i); setCat('All') }} className={`border-b-2 pb-2 font-bold ${optical === !!i ? 'border-primary text-primary' : 'border-transparent'}`}>{label}</button>)}</div>
    <div className="my-4 flex gap-2 overflow-x-auto">{(optical ? ['All', 'Frames', 'Glasses', 'Lenses'] : cats).map(c => <button key={c} onClick={() => setCat(c)} aria-pressed={cat === c} className={`whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium ${cat === c ? 'bg-primary text-white' : 'bg-white'}`}>{c}</button>)}</div>
    <section className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-gradient-to-r from-primary to-accent p-6 text-ink">
      <div><h1 className="text-3xl font-extrabold">{t('Medicine at your door')}</h1><p className="font-medium">Use code CURE10 for 10% off your cart.</p></div>
      <button onClick={() => setRx(true)} className="btn flex items-center gap-2 !bg-white !text-ink"><Upload size={16} />Upload Prescription to Order</button></section>
    {!list.length && <p>No product found. Try another name or category.</p>}
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">{list.map(m => <article key={m.id} className="panel flex flex-col !p-4">
      <span className={`self-start rounded-full px-2 py-0.5 text-xs font-bold ${m.stock === 0 ? 'bg-red-100 text-red-700' : m.stock < 20 ? 'bg-amber-100 text-amber-800' : 'bg-accent/15 text-green-800'}`}>{m.stock === 0 ? 'Out of stock' : m.stock < 20 ? `Only ${m.stock} left` : 'In stock'}</span>
      <h2 className="mt-2 font-bold">{m.name}</h2><p className="text-sm text-slate-500">{m.generic}</p><p className="text-sm">{m.brand}, {m.pack}</p>
      {m.prescriptionRequired && <p className="text-xs font-bold text-amber-700">Rx Required</p>}
      <div className="mt-auto pt-3"><b className="text-lg">{tk(m.price)}</b><button className="btn mt-2 w-full !px-2 disabled:opacity-40" disabled={m.stock === 0} onClick={() => addToCart(m.id)}>Add to Cart</button></div></article>)}</div>
    <AnimatePresence>{drawer && <motion.div key="bg" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[60] bg-ink/50" onClick={() => setDrawer(false)}>
      <motion.aside role="dialog" aria-label="Cart" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'tween' }} onClick={e => e.stopPropagation()} className="absolute inset-y-0 right-0 flex w-full max-w-sm flex-col bg-white p-5">
        <div className="flex justify-between"><h2 className="text-xl font-extrabold">Your cart</h2><button aria-label="Close cart" onClick={() => setDrawer(false)}><X /></button></div>
        <div className="flex-1 overflow-y-auto"><CartItems /></div>
        <p className="flex justify-between border-t py-3 font-bold"><span>Subtotal</span>{tk(subtotal)}</p>
        {count > 0 && <Link to="/pharmacy/checkout" className="btn text-center">Go to checkout</Link>}</motion.aside></motion.div>}</AnimatePresence>
    {rx && <PrescriptionModal onClose={() => setRx(false)} />}</main>
}
