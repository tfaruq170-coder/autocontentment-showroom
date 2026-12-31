
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { supabase } from '../../lib/supabase'

export default function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')

    if (!supabase) {
      setError('Supabase configuration is missing.')
      return
    }

    setLoading(true)

    const { data, error: loginError } =
      await supabase.auth.signInWithPassword({
        email,
        password,
      })

    if (loginError) {
      setError(loginError.message)
      setLoading(false)
      return
    }

    const { data: admin, error: adminError } = await supabase
      .from('admin_users')
      .select('id')
      .eq('id', data.user.id)
      .maybeSingle()

    if (adminError || !admin) {
      await supabase.auth.signOut()
      setError('This account is not authorised to access the admin dashboard.')
      setLoading(false)
      return
    }

    navigate('/admin', { replace: true })
  }

  return (
    <main className="min-h-screen bg-[#002b13] px-5 py-16 text-white">
      <div className="mx-auto flex min-h-[75vh] max-w-md flex-col justify-center">

        <Link
          to="/"
          className="mb-12 text-center text-sm font-semibold tracking-[0.35em]"
        >
          AUTO<span className="text-[#65c68b]">CONTENTMENT</span>
        </Link>

        <div className="mb-8">
          <p className="mb-4 text-xs uppercase tracking-[0.3em] text-[#65c68b]">
            Restricted access
          </p>

          <h1 className="mb-3 text-4xl font-light">
            Welcome back.
          </h1>

          <p className="text-sm text-white/50">
            Sign in to manage your digital showroom.
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm text-white/70">
              Email address
            </label>

            <input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Enter your email"
              className="w-full border border-white/15 bg-white/[0.04] px-4 py-4 text-white outline-none transition focus:border-[#078243]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-white/70">
              Password
            </label>

            <input
              type="password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
              className="w-full border border-white/15 bg-white/[0.04] px-4 py-4 text-white outline-none transition focus:border-[#078243]"
            />
          </div>

          {error && (
            <p className="text-sm text-red-400">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#078243] px-5 py-4 text-sm font-semibold uppercase tracking-widest text-white transition hover:bg-[#096b39] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <Link
          to="/"
          className="mt-8 text-center text-xs text-white/40 transition hover:text-[#65c68b]"
        >
          Return to showroom
        </Link>
      </div>
    </main>
  )
}
