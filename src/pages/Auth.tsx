import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { home, useCure } from '../context/CureContext'
import { Logo } from '../components/ui'
export default function Auth() {
  const { login, signup } = useCure()
  const go = useNavigate()
  const [tab, setTab] = useState<'in' | 'up'>('in')
  const [f, setF] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (tab === 'up' && !f.name.trim()) return setError('Enter your full name.')
    const u = tab === 'in' ? login(f.email, f.password) : signup(f.name, f.email, f.password)
    if (u) go(home[u.role])
    else
      setError(
        tab === 'in' ? 'Email or password is wrong.' : 'This email already has an account. Sign in instead.'
      )
  }
  const input = (k: keyof typeof f, label: string, type = 'text') => (
    <label className="block text-sm font-medium">
      {label}
      <input
        className="field mt-1"
        required
        type={type}
        minLength={k === 'password' ? 6 : undefined}
        value={f[k]}
        onChange={e => setF({ ...f, [k]: e.target.value })}
      />
    </label>
  )
  return (
    <main className="site grid min-h-screen place-items-center p-4 pb-24">
      <div className="panel w-full max-w-md !p-8">
        <Logo />
        <div className="my-6 grid grid-cols-2 rounded-full bg-ice p-1">
          {(['in', 'up'] as const).map(t => (
            <button
              key={t}
              onClick={() => {
                setTab(t)
                setError('')
              }}
              className="relative py-2 text-sm font-bold"
            >
              {tab === t && (
                <motion.span layoutId="tab" className="absolute inset-0 rounded-full bg-white shadow" />
              )}
              <span className="relative">{t === 'in' ? 'Sign in' : 'Sign up'}</span>
            </button>
          ))}
        </div>
        <form onSubmit={submit} className="space-y-4">
          {tab === 'up' && input('name', 'Full name')}
          {input('email', 'Email', 'email')}
          {input('password', 'Password', 'password')}
          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}
          <button className="btn w-full">{tab === 'in' ? 'Sign in' : 'Create patient account'}</button>
        </form>
        <p className="mt-4 text-sm text-slate-500">Demo: patient@curebd.com, password demo123</p>
      </div>
    </main>
  )
}
