import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { supabase } from '../../lib/supabase'
import logo from '../../assets/logo.png'

export default function Login() {
  const navigate = useNavigate()
  const reduceMotion = useReducedMotion()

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
    <main className="flex min-h-screen items-center justify-center overflow-hidden bg-[#002b13] px-5 py-16 text-white">

      <motion.div
        initial={{ opacity: 0, y: reduceMotion ? 0 : 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
        className="w-full max-w-md"
      >
        <motion.div
          initial={{ opacity: 0, scale: reduceMotion ? 1 : 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="mb-12 flex justify-center"
        >
          <Link to="/">
            <img
              src={logo}
              alt="AutoContentment"
              className="h-20 w-auto max-w-[240px] object-contain"
            />
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: reduceMotion ? 0 : 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mb-8"
        >
          <p className="mb-4 text-xs uppercase tracking-[0.3em] text-[#65c68b]">
            Restricted access
          </p>

          <h1 className="mb-3 text-4xl font-light">
            Welcome back.
          </h1>

          <p className="text-sm text-white/50">
            Sign in to manage your digital showroom.
          </p>
        </motion.div>

        <motion.form
          onSubmit={handleLogin}
          initial={{ opacity: 0, y: reduceMotion ? 0 : 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="space-y-5"
        >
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
              className="w-full border border-white/15 bg-white/[0.04] px-4 py-4 text-white outline-none transition duration-300 focus:border-[#078243]"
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
              className="w-full border border-white/15 bg-white/[0.04] px-4 py-4 text-white outline-none transition duration-300 focus:border-[#078243]"
            />
          </div>

          <AnimatePresence mode="wait">
            {error && (
              <motion.p
                key="login-error"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="text-sm text-red-400"
              >
                {error}
              </motion.p>
            )}
          </AnimatePresence>

          <motion.button
            type="submit"
            disabled={loading}
            whileHover={reduceMotion ? undefined : { y: -2 }}
            whileTap={reduceMotion ? undefined : { scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="w-full bg-[#078243] px-5 py-4 text-sm font-semibold uppercase tracking-widest text-white transition-colors duration-300 hover:bg-[#096b39] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </motion.button>
        </motion.form>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          <Link
            to="/"
            className="mt-8 block text-center text-xs text-white/40 transition duration-300 hover:text-[#65c68b]"
          >
            Return to showroom
          </Link>
        </motion.div>

      </motion.div>
    </main>
  )
}