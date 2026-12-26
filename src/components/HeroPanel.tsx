import { Link } from 'react-router-dom'
import { useCure } from '../context/CureContext'
import { nextSlot } from '../utils'

export default function HeroPanel() {
  const { db } = useCure()
  return (
    <aside className="hidden rounded-2xl border border-white/20 bg-[#0a2540]/70 p-6 backdrop-blur-md xl:block">
      <h2 className="text-2xl font-bold">Next available doctors</h2>
      <ul className="mt-3 divide-y divide-white/15">
        {db.doctors.slice(0, 4).map(d => (
          <li key={d.id} className="flex items-center justify-between gap-3 py-3">
            <span className="text-base text-white/75">
              <b className="block text-lg text-white">{d.name}</b>
              {d.specialty}
              <span className="block">{nextSlot(d, db.appointments)}</span>
            </span>
            <Link to={`/book-appointment?doctor=${d.id}`} className="btn shrink-0 !px-4 !py-2 text-base">
              Book
            </Link>
          </li>
        ))}
      </ul>
      <Link to="/doctors" className="mt-3 block text-base font-bold underline underline-offset-4">
        See all doctors
      </Link>
    </aside>
  )
}
