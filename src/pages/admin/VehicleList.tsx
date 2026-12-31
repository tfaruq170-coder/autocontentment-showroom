import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { motion, useReducedMotion } from 'framer-motion'
import { supabase } from '../../lib/supabase'
import logo from '../../assets/logo.png'

type DashboardVehicle = {
  id: string
  make: string
  model: string
  year: number
  price: number | null
  status: 'available' | 'sold'
  created_at: string
}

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
        supabase.from('vehicles').select('id', { count: 'exact', head: true }),
        supabase.from('vehicles').select('id', { count: 'exact', head: true }).eq('status', 'available'),
        supabase.from('vehicles').select('id', { count: 'exact', head: true }).eq('status', 'sold'),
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

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: reduceMotion ? 0 : 0.12,
      },
    },
  }

  const itemVariants = {
    hidden: {
      opacity: 0,
      y: reduceMotion ? 0 : 20,
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.55,
        ease: 'easeOut' as const,
      },
    },
  }

  return (
    <main className="min-h-screen overflow-hidden bg-[#f5f7f5] text-[#17251b]">

      <motion.header
        initial={{ opacity: 0, y: reduceMotion ? 0 : -15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="border-b border-[#e1e9e2] bg-white"
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">

          <Link to="/">
            <img
              src={logo}
              alt="AutoContentment"
              className="h-14 w-auto max-w-[190px] object-contain"
            />
          </Link>

          <motion.button
            onClick={handleLogout}
            whileHover={reduceMotion ? undefined : { y: -2 }}
            whileTap={reduceMotion ? undefined : { scale: 0.97 }}
            className="border border-[#dce6de] px-4 py-2 text-sm text-[#003919] transition duration-300 hover:bg-[#003919] hover:text-white"
          >
            Log out
          </motion.button>

        </div>
      </motion.header>

      <div className="mx-auto max-w-7xl px-5 py-12">

        <motion.div
          initial={{ opacity: 0, y: reduceMotion ? 0 : 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.1 }}
          className="mb-10 flex flex-wrap items-center justify-between gap-5"
        >
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.25em] text-[#078243]">
              Administration
            </p>

            <h1 className="font-display text-4xl text-[#003919]">
              Dashboard
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Manage your dealership's digital showroom.
            </p>
          </div>

          <motion.div
            whileHover={reduceMotion ? undefined : { y: -3 }}
            whileTap={reduceMotion ? undefined : { scale: 0.97 }}
          >
            <Link
              to="/admin/vehicles/new"
              className="inline-block bg-[#078243] px-6 py-4 text-sm font-semibold text-white transition duration-300 hover:bg-[#005c2c]"
            >
              + Add new vehicle
            </Link>
          </motion.div>
        </motion.div>

        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            {error}
          </motion.div>
        )}

        <motion.section
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="mb-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {[
            { label: 'Total vehicles', value: total, note: 'All listings' },
            { label: 'Available vehicles', value: available, note: 'Currently for sale' },
            { label: 'Sold vehicles', value: sold, note: 'Completed sales' },
          ].map((item) => (
            <motion.div
              key={item.label}
              variants={itemVariants}
              whileHover={reduceMotion ? undefined : { y: -5 }}
              className="border border-[#e4ebe5] bg-white p-7 shadow-sm transition-shadow duration-300 hover:shadow-lg"
            >
              <p className="text-sm text-gray-500">
                {item.label}
              </p>

              <p className="mt-4 text-4xl font-semibold text-[#003919]">
                {loading ? '—' : item.value}
              </p>

              <p className="mt-2 text-xs text-[#078243]">
                {item.note}
              </p>
            </motion.div>
          ))}
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: reduceMotion ? 0 : 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.4 }}
          className="border border-[#e4ebe5] bg-white shadow-sm"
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
              className="text-sm font-semibold text-[#078243] transition hover:underline"
            >
              Add vehicle →
            </Link>

          </div>

          {loading ? (
            <div className="p-8 text-sm text-gray-500">
              Loading dashboard...
            </div>
          ) : vehicles.length === 0 ? (
            <div className="px-6 py-14 text-center">

              <h3 className="text-lg font-semibold text-[#003919]">
                Your inventory is empty
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                Add your first vehicle to get started.
              </p>

              <Link
                to="/admin/vehicles/new"
                className="mt-6 inline-block bg-[#078243] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#005c2c]"
              >
                Add your first vehicle
              </Link>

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

                <motion.tbody
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                >
                  {vehicles.map((vehicle) => (
                    <motion.tr
                      key={vehicle.id}
                      variants={itemVariants}
                      className="border-t border-[#edf1ed] transition-colors duration-200 hover:bg-[#f7faf7]"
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
                </motion.tbody>

              </table>
            </div>
          )}
        </motion.section>

      </div>
    </main>
  )
}