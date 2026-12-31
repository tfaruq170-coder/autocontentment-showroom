
import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { motion, useReducedMotion } from 'framer-motion'
import logo from '../../assets/logo.png'
import forecourt from '../../assets/office-forecourt.jpg'
import { supabase } from '../../lib/supabase'

type DashboardVehicle = {
  id: string
  make: string
  model: string
  year: number
  price: number | null
  status: 'available' | 'sold'
  created_at: string
}

const ease = [0.22, 1, 0.36, 1] as const

export default function VehicleList() {
  const navigate = useNavigate()
  const reduceMotion = useReducedMotion()

  const [vehicles, setVehicles] = useState<DashboardVehicle[]>([])
  const [total, setTotal] = useState(0)
  const [available, setAvailable] = useState(0)
  const [sold, setSold] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadDashboard = useCallback(async () => {
    if (!supabase) {
      setError('Supabase configuration is missing.')
      setLoading(false)
      return
    }

    const { data: sessionData } = await supabase.auth.getSession()

    if (!sessionData.session) {
      navigate('/admin/login', { replace: true })
      return
    }

    const { data: admin, error: adminError } = await supabase
      .from('admin_users')
      .select('id')
      .eq('id', sessionData.session.user.id)
      .maybeSingle()

    if (adminError || !admin) {
      await supabase.auth.signOut()
      navigate('/admin/login', { replace: true })
      return
    }

    const [allResult, availableResult, soldResult, recentResult] =
      await Promise.all([
        supabase.from('vehicles').select('id', {
          count: 'exact',
          head: true,
        }),
        supabase
          .from('vehicles')
          .select('id', { count: 'exact', head: true })
          .eq('status', 'available'),
        supabase
          .from('vehicles')
          .select('id', { count: 'exact', head: true })
          .eq('status', 'sold'),
        supabase
          .from('vehicles')
          .select('id, make, model, year, price, status, created_at')
          .order('created_at', { ascending: false })
          .limit(5),
      ])

    const queryError =
      allResult.error ||
      availableResult.error ||
      soldResult.error ||
      recentResult.error

    if (queryError) {
      setError(queryError.message)
    } else {
      setTotal(allResult.count ?? 0)
      setAvailable(availableResult.count ?? 0)
      setSold(soldResult.count ?? 0)
      setVehicles((recentResult.data ?? []) as DashboardVehicle[])
    }

    setLoading(false)
  }, [navigate])

  useEffect(() => {
    void loadDashboard()
  }, [loadDashboard])

  const handleLogout = async () => {
    if (!supabase) return
    await supabase.auth.signOut()
    navigate('/admin/login', { replace: true })
  }

  const formatPrice = (price: number | null) => {
    if (price === null) return 'Price on request'

    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      maximumFractionDigits: 0,
    }).format(price)
  }

  const stats = [
    {
      label: 'Total vehicles',
      value: total,
      note: 'All showroom listings',
      number: '01',
    },
    {
      label: 'Available vehicles',
      value: available,
      note: 'Currently available',
      number: '02',
    },
    {
      label: 'Sold vehicles',
      value: sold,
      note: 'Successfully marked sold',
      number: '03',
    },
  ]

  return (
    <main className="min-h-screen overflow-hidden bg-[#002b13] text-white">
      <motion.header
        initial={reduceMotion ? false : { opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease }}
        className="relative z-10 border-b border-white/10 bg-[#00230f]"
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-5 px-5 py-4">
          <Link to="/" aria-label="AutoContentment homepage">
            <img
              src={logo}
              alt="AutoContentment"
              className="h-16 w-auto max-w-[220px] object-contain object-left"
            />
          </Link>

          <div className="flex items-center gap-5">
            <span className="hidden text-xs font-semibold uppercase tracking-[0.2em] text-[#8bd5a5] sm:inline">
              Administration
            </span>

            <motion.button
              onClick={handleLogout}
              whileHover={reduceMotion ? undefined : { y: -2 }}
              whileTap={reduceMotion ? undefined : { scale: 0.97 }}
              className="border border-white/30 px-5 py-2.5 text-sm text-white transition duration-300 hover:border-[#8bd5a5] hover:bg-[#8bd5a5] hover:text-[#002b13]"
            >
              Log out
            </motion.button>
          </div>
        </div>
      </motion.header>

      <div className="mx-auto max-w-7xl px-5 py-10">
        <motion.section
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease }}
          className="relative mb-10 min-h-[290px] overflow-hidden bg-[#064b2a]"
        >
          <motion.img
            src={forecourt}
            alt="AutoContentment dealership"
            initial={reduceMotion ? false : { scale: 1.12 }}
            animate={{ scale: 1 }}
            transition={{ duration: 1.3, ease }}
            className="absolute inset-0 h-full w-full object-cover"
          />

          <div className="absolute inset-0 bg-gradient-to-r from-[#002b13]/95 via-[#002b13]/75 to-[#002b13]/20" />

          <div className="relative z-10 flex min-h-[290px] flex-col items-start justify-center px-7 py-10 sm:px-12">
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.3em] text-[#8bd5a5]">
              AutoContentment management
            </p>

            <h1 className="max-w-xl font-display text-4xl leading-tight text-white sm:text-5xl">
              Welcome to your showroom.
            </h1>

            <p className="mt-4 max-w-lg text-sm leading-7 text-white/75">
              Your vehicles, inventory and digital dealership experience,
              all managed from one place.
            </p>

            <motion.div
              className="mt-7"
              whileHover={reduceMotion ? undefined : { y: -4, scale: 1.03 }}
              whileTap={reduceMotion ? undefined : { scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 350, damping: 20 }}
            >
              <Link
                to="/admin/vehicles/new"
                className="group inline-flex items-center gap-2 bg-[#78c995] px-7 py-3.5 text-sm font-bold text-[#002b13] shadow-lg shadow-black/10 transition-all duration-300 hover:bg-white hover:shadow-xl"
              >
                <span className="text-lg transition-transform duration-300 group-hover:rotate-90">
                  +
                </span>
                Add a vehicle
              </Link>
            </motion.div>
          </div>
        </motion.section>

        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1, ease }}
          className="mb-6 flex flex-wrap items-end justify-between gap-4"
        >
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.25em] text-[#78c995]">
              Overview
            </p>
            <h2 className="font-display text-3xl text-white">
              Your dealership at a glance
            </h2>
          </div>

          <span className="text-xs text-[#a4c7af]">
            Live inventory overview
          </span>
        </motion.div>

        <motion.section
          className="mb-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
          initial="hidden"
          animate="visible"
          variants={{
            hidden: {},
            visible: {
              transition: {
                staggerChildren: reduceMotion ? 0 : 0.1,
              },
            },
          }}
        >
          {stats.map((item) => (
            <motion.div
              key={item.label}
              variants={{
                hidden: reduceMotion
                  ? { opacity: 1, y: 0 }
                  : { opacity: 0, y: 22 },
                visible: {
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.55, ease },
                },
              }}
              whileHover={
                reduceMotion
                  ? undefined
                  : { y: -6, backgroundColor: '#0a6135' }
              }
              className="relative overflow-hidden border border-white/10 bg-[#064b2a] p-7 transition-colors duration-300"
            >
              <span className="absolute right-6 top-5 text-xs font-semibold tracking-widest text-[#78c995]/50">
                {item.number}
              </span>

              <div className="mb-7 h-1 w-12 bg-[#78c995]" />

              <p className="text-sm font-medium text-[#c0dbc8]">
                {item.label}
              </p>

              <p className="mt-3 text-5xl font-semibold tracking-tight text-white">
                {loading ? '—' : item.value}
              </p>

              <p className="mt-3 text-xs text-[#8fc5a1]">
                {item.note}
              </p>
            </motion.div>
          ))}
        </motion.section>

        {error && (
          <div
            role="alert"
            className="mb-6 border border-red-300/30 bg-red-950/40 p-4 text-sm text-red-200"
          >
            {error}
          </div>
        )}

        <motion.section
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.2, ease }}
          className="overflow-hidden border border-[#a9d4b5]/30 bg-[#e7f1e8] text-[#123c24]"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#cbdccc] px-6 py-6 sm:px-8">
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-[#078243]">
                Inventory management
              </p>
              <h2 className="text-2xl font-semibold text-[#003919]">
                Recent vehicles
              </h2>
              <p className="mt-1 text-sm text-[#54745d]">
                Your latest additions to the showroom.
              </p>
            </div>

            <motion.div
              whileHover={reduceMotion ? undefined : { y: -3, scale: 1.03 }}
              whileTap={reduceMotion ? undefined : { scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 350, damping: 20 }}
            >
              <Link
                to="/admin/vehicles/new"
                className="group inline-flex items-center gap-2 bg-[#078243] px-5 py-3 text-sm font-semibold text-white shadow-md transition-all duration-300 hover:bg-[#003919] hover:shadow-lg"
              >
                <span className="text-lg transition-transform duration-300 group-hover:rotate-90">
                  +
                </span>
                Add vehicle
              </Link>
            </motion.div>
          </div>

          {loading ? (
            <div className="p-8 text-sm text-[#54745d]">
              Loading your inventory...
            </div>
          ) : vehicles.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-[#d2e7d5] text-2xl text-[#078243]">
                +
              </div>

              <h3 className="text-xl font-semibold text-[#003919]">
                Your inventory is empty
              </h3>

              <p className="mt-2 text-sm text-[#54745d]">
                Add your first vehicle to start building your digital showroom.
              </p>

              <Link
                to="/admin/vehicles/new"
                className="mt-6 inline-block bg-[#078243] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#003919]"
              >
                Add your first vehicle
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[620px] text-left text-sm">
                <thead className="bg-[#d7e8d9] text-xs uppercase tracking-wider text-[#42644b]">
                  <tr>
                    <th className="px-6 py-4">Vehicle</th>
                    <th className="px-6 py-4">Price</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Date added</th>
                  </tr>
                </thead>

                <tbody>
                  {vehicles.map((vehicle, index) => (
                    <motion.tr
                      key={vehicle.id}
                      initial={reduceMotion ? false : { opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        duration: 0.4,
                        delay: reduceMotion ? 0 : index * 0.07,
                        ease,
                      }}
                      className="border-t border-[#cfdfd1] transition-colors duration-200 hover:bg-[#d9eadb]"
                    >
                      <td className="px-6 py-5 font-semibold text-[#003919]">
                        {vehicle.year} {vehicle.make} {vehicle.model}
                      </td>

                      <td className="px-6 py-5 text-[#42644b]">
                        {formatPrice(vehicle.price)}
                      </td>

                      <td className="px-6 py-5">
                        <span
                          className={
                            vehicle.status === 'available'
                              ? 'inline-block bg-[#c9e8d0] px-3 py-1 text-xs font-semibold text-[#08723b]'
                              : 'inline-block bg-[#dce3dc] px-3 py-1 text-xs font-semibold text-[#53645a]'
                          }
                        >
                          {vehicle.status}
                        </span>
                      </td>

                      <td className="px-6 py-5 text-[#54745d]">
                        {new Date(vehicle.created_at).toLocaleDateString()}
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </motion.section>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 py-6 text-xs text-[#91b69c]">
          <span>AutoContentment Digital Showroom</span>
          <span>Premium automobiles. Exceptional experiences.</span>
        </div>
      </div>
    </main>
  )
}