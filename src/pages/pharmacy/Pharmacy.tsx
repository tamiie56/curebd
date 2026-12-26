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
  const list = db.medicines.filter(
    m =>
      m.expiry >= today() &&
      (m.category === 'Optical') === optical &&
      (cat === 'All' ||
        (optical
          ? m.generic === cat
          : cat === 'Prescription'
            ? m.prescriptionRequired
            : m.category === cat)) &&
      `${m.name} ${m.generic}`.toLowerCase().includes(term)
  )
  const catList = optical ? ['All', 'Frames', 'Glasses', 'Lenses'] : cats
  return (
    <main className="pb-24">
      <div className="pharmacy-top bg-green-800 text-white print:hidden">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-5">
          <h1 className="mr-4 text-2xl font-bold">{t('Medicine at your door')}</h1>
          <div className="relative min-w-[14rem] flex-1 text-ink">
            <input
              className="field"
              aria-label="Search medicine"
              placeholder={t('Search by brand or generic name')}
              value={q}
              onChange={e => setQ(e.target.value)}
            />
          </div>
          <button
            onClick={() => setRx(true)}
            className="flex items-center gap-2 border border-white px-4 py-2 font-semibold"
          >
            <Upload size={16} />
            Upload Prescription
          </button>
          <button
            onClick={() => setDrawer(true)}
            aria-label={`Open cart, ${count} items`}
            className="flex items-center gap-2 bg-white px-4 py-2 font-semibold text-ink"
          >
            <ShoppingCart size={18} />
            Cart ({count})
          </button>
        </div>
      </div>
      <p className="bg-ink px-4 py-2 text-center text-sm text-white">
        Use code CURE10 for 10% off your cart.
      </p>
      <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] items-start gap-6 px-4 py-6 md:grid-cols-[14rem_1fr]">
        <aside className="panel !p-0 max-md:!border-0 max-md:!bg-transparent max-md:!shadow-none">
          <div className="grid grid-cols-2 border-b border-slate-200 max-md:gap-1 max-md:rounded-xl max-md:border max-md:p-1">
            {['Medicines', 'Optical'].map((label, i) => (
              <button
                key={label}
                aria-pressed={optical === !!i}
                onClick={() => {
                  setOptical(!!i)
                  setCat('All')
                }}
                className={`py-2.5 text-sm font-bold max-md:!rounded-lg ${optical === !!i ? 'bg-green-800 text-white' : ''}`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2 pt-3 md:flex-col md:flex-nowrap md:gap-0 md:pt-0">
            {catList.map(c => (
              <button
                key={c}
                onClick={() => setCat(c)}
                aria-pressed={cat === c}
                className={`whitespace-nowrap border-slate-200 px-4 py-2.5 text-left max-md:!rounded-full max-md:border max-md:py-1.5 max-md:text-sm md:border-b ${cat === c ? 'bg-ink font-bold text-white' : ''}`}
              >
                {c}
              </button>
            ))}
          </div>
        </aside>
        <div>
          <p className="mb-3 text-sm text-slate-600">{list.length} products</p>
          {!list.length && <p>No product found. Try another name or category.</p>}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-4">
            {list.map(m => (
              <article key={m.id} className="panel flex flex-col !p-0">
                {m.prescriptionRequired && (
                  <span className="m-3 mb-0 self-start bg-amber-800 px-2 py-0.5 text-xs font-bold text-white">
                    Rx Required
                  </span>
                )}
                <div className="flex flex-1 flex-col p-3">
                  <h2 className="font-bold">{m.name}</h2>
                  <p className="text-sm text-slate-600">{m.generic}</p>
                  <p className="text-sm text-slate-600">
                    {m.brand}, {m.pack}
                  </p>
                  <div className="mt-auto pt-3">
                    <p
                      className={`text-xs font-bold ${m.stock === 0 ? 'text-red-700' : m.stock < 20 ? 'text-amber-700' : 'text-green-700'}`}
                    >
                      {m.stock === 0 ? 'Out of stock' : m.stock < 20 ? `Only ${m.stock} left` : 'In stock'}
                    </p>
                    <b className="text-lg">{tk(m.price)}</b>
                    <button
                      className="btn mt-2 w-full !bg-green-800 !px-2"
                      disabled={m.stock === 0}
                      onClick={() => addToCart(m.id)}
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
      <AnimatePresence>
        {drawer && (
          <motion.div
            key="bg"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-ink/50"
            onClick={() => setDrawer(false)}
          >
            <motion.aside
              role="dialog"
              aria-label="Cart"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween' }}
              onClick={e => e.stopPropagation()}
              className="absolute inset-y-0 right-0 flex w-full max-w-sm flex-col bg-white p-5"
            >
              <div className="flex justify-between">
                <h2 className="text-xl font-extrabold">Your cart</h2>
                <button aria-label="Close cart" onClick={() => setDrawer(false)}>
                  <X />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto">
                <CartItems />
              </div>
              <p className="flex justify-between border-t py-3 font-bold">
                <span>Subtotal</span>
                {tk(subtotal)}
              </p>
              {count > 0 && (
                <Link to="/pharmacy/checkout" className="btn text-center">
                  Go to checkout
                </Link>
              )}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
      {rx && <PrescriptionModal onClose={() => setRx(false)} />}
    </main>
  )
}
