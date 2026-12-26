import BloodGrid from '../../components/BloodGrid'
import BloodRequestForm from '../../components/BloodRequestForm'
import DonorForm from '../../components/DonorForm'
import Footer from '../../components/Footer'

export default function BloodBank() {
  return (
    <>
      <main className="mx-auto max-w-6xl space-y-8 px-4 py-10">
        <div>
          <h1 className="text-3xl font-extrabold md:text-4xl">Blood bank</h1>
          <p className="mt-2 max-w-2xl text-slate-600">
            Check what is in stock, ask for units for a patient, or join the donor list. In an emergency, call
            999 or come straight to the emergency room.
          </p>
        </div>
        <BloodGrid />
        <div className="grid items-start gap-5 lg:grid-cols-2">
          <BloodRequestForm />
          <DonorForm />
        </div>
      </main>
      <Footer />
    </>
  )
}
