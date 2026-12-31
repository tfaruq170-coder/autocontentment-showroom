
import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { motion, useReducedMotion } from 'framer-motion'
import logo from '../../assets/logo.png'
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

  const pageInitial = reduceMotion ? false : { opacity: 0, y: 18 }
  const pageAnimate = { opacity: 1, y: 0 }
  const cardTransition = { duration: 0.55, ease }

  const stats = [
    {
      label: 'Total vehicles',
      value: total,
      note: 'All listings',
    },
    {
      label: 'Available vehicles',
      value: available,
      note: 'Currently for sale',
    },
    {
      label: 'Sold vehicles',
      value: sold,
      note: 'Completed sales',
    },
  ]

  return (
    <main className="min-h-screen bg-[#f5f7f5] text-[#17251b]">

      {/* Dashboard Header */}
      <motion.header
        className="relative z-10 border-b border-white/10 bg-[#002b13]"
        initial={reduceMotion ? false : { opacity: 0, y: -14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease }}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-5 px-5 py-4">

          <Link
            to="/"
            aria-label="AutoContentment homepage"
            className="block"
          >
            <img
              src={logo}
              alt="AutoContentment"
              className="h-16 w-auto max-w-[220px] object-contain object-left"
            />
          </Link>

          <div className="flex items-center gap-5">
            <span className="hidden text-xs font-semibold uppercase tracking-[0.2em] text-[#65c68b] sm:inline">
              Admin Dashboard
            </span>

            <motion.button
              onClick={handleLogout}
              whileHover={reduceMotion ? undefined : { y: -2 }}
              whileTap={reduceMotion ? undefined : { scale: 0.97 }}
              className="border border-white/30 px-5 py-2.5 text-sm text-white transition duration-300 hover:bg-white hover:text-[#003919]"
            >
              Log out
            </motion.button>
          </div>
        </div>
      </motion.header>

      {/* Dashboard Content */}
      <div className="mx-auto max-w-7xl px-5 py-12">

        {/* Welcome Section */}
        <motion.div
          className="mb-10 flex flex-wrap items-center justify-between gap-5"
          initial={pageInitial}
          animate={pageAnimate}
          transition={{ duration: 0.65, delay: 0.08, ease }}
        >
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.25em] text-[#078243]">
              Administration
            </p>

            <h1 className="font-display text-4xl text-[#003919]">
              Dashboard
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Manage your dealership&apos;s digital showroom.
            </p>
          </div>

          <motion.div
            whileHover={reduceMotion ? undefined : { y: -3 }}
            whileTap={reduceMotion ? undefined : { scale: 0.98 }}
          >
            <Link
              to="/admin/vehicles/new"
              className="inline-flex bg-[#078243] px-6 py-4 text-sm font-semibold text-white transition-colors duration-300 hover:bg-[#005c2c]"
            >
              + Add new vehicle
            </Link>
          </motion.div>
        </motion.div>

        {/* Error Message */}
        {error && (
          <motion.div
            role="alert"
            className="mb-6 border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            initial={reduceMotion ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {error}
          </motion.div>
        )}

        {/* Statistics */}
        <motion.section
          className="mb-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
          initial="hidden"
          animate="visible"
          variants={{
            hidden: {},
            visible: {
              transition: {
                staggerChildren: reduceMotion ? 0 : 0.09,
                delayChildren: 0.12,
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
                  transition: cardTransition,
                },
              }}
              whileHover={
                reduceMotion
                  ? undefined
                  : {
                      y: -5,
                      boxShadow: '0 18px 35px rgba(0,57,25,0.08)',
                    }
              }
              className="border border-[#e4ebe5] bg-white p-7 transition-colors duration-300"
            >
              <p className="text-sm text-gray-500">{item.label}</p>

              <p className="mt-4 text-4xl font-semibold text-[#003919]">
                {loading ? '—' : item.value}
              </p>

              <p className="mt-2 text-xs text-[#078243]">
                {item.note}
              </p>
            </motion.div>
          ))}
        </motion.section>

        {/* Recent Vehicles */}
        <motion.section
          className="border border-[#e4ebe5] bg-white"
          initial={pageInitial}
          animate={pageAnimate}
          transition={{ duration: 0.65, delay: 0.38, ease }}
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e8eee9] px-6 py-5">
            <div>
              <h2 className="text-xl font-semibold text-[#003919]">
                Recent vehicles
              </h2>

              <p className="mt-1 text-xs text-gray-500">
                Your latest inventory additions.
              </p>
            </div>

            <Link
              to="/admin/vehicles/new"
              className="text-sm font-semibold text-[#078243] transition-colors hover:text-[#003919] hover:underline"
            >
              Add vehicle →
            </Link>
          </div>

          {loading ? (
            <p className="p-8 text-sm text-gray-500">
              Loading dashboard...
            </p>
          ) : vehicles.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <h3 className="text-lg font-semibold text-[#003919]">
                Your inventory is empty
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                Add your first vehicle to get started.
              </p>

              <motion.div
                className="mt-6 inline-block"
                whileHover={reduceMotion ? undefined : { y: -2 }}
                whileTap={reduceMotion ? undefined : { scale: 0.98 }}
              >
                <Link
                  to="/admin/vehicles/new"
                  className="inline-block bg-[#078243] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#005c2c]"
                >
                  Add your first vehicle
                </Link>
              </motion.div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-sm">
                <thead className="bg-[#f7faf7] text-xs uppercase tracking-wider text-gray-500">
                  <tr>
                    <th className="px-6 py-4">Vehicle</th>
                    <th className="px-6 py-4">Price</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Added</th>
                  </tr>
                </thead>

                <tbody>
                  {vehicles.map((vehicle, index) => (
                    <motion.tr
                      key={vehicle.id}
                      className="border-t border-[#edf1ed] transition-colors hover:bg-[#f9fbf9]"
                      initial={
                        reduceMotion
                          ? false
                          : { opacity: 0, x: -10 }
                      }
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        duration: 0.35,
                        delay: reduceMotion ? 0 : index * 0.055,
                        ease,
                      }}
                    >
                      <td className="px-6 py-5 font-semibold text-[#003919]">
                        {vehicle.year} {vehicle.make} {vehicle.model}
                      </td>

                      <td className="px-6 py-5 text-gray-600">
                        {formatPrice(vehicle.price)}
                      </td>

                      <td className="px-6 py-5">
                        <span
                          className={
                            vehicle.status === 'available'
                              ? 'bg-green-50 px-3 py-1 text-xs font-semibold text-green-700'
                              : 'bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600'
                          }
                        >
                          {vehicle.status}
                        </span>
                      </td>

                      <td className="px-6 py-5 text-gray-500">
                        {new Date(vehicle.created_at).toLocaleDateString()}
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </motion.section>
      </div>
    </main>
  )
}
