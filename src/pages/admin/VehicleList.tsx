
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
  is_featured: boolean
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
  const [busyId, setBusyId] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [search, setSearch] = useState('')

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

    const [allResult, availableResult, soldResult, inventoryResult] =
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
          .select(
            'id, make, model, year, price, status, is_featured, created_at',
          )
          .order('created_at', { ascending: false }),
      ])

    const queryError =
      allResult.error ||
      availableResult.error ||
      soldResult.error ||
      inventoryResult.error

    if (queryError) {
      setError(queryError.message)
    } else {
      setTotal(allResult.count ?? 0)
      setAvailable(availableResult.count ?? 0)
      setSold(soldResult.count ?? 0)
      setVehicles((inventoryResult.data ?? []) as DashboardVehicle[])
      setError('')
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

  const updateVehicle = async (
    id: string,
    changes: Partial<Pick<DashboardVehicle, 'status' | 'is_featured'>>,
    successMessage: string,
  ) => {
    if (!supabase || busyId) return

    setBusyId(id)
    setError('')
    setNotice('')

    const { error: updateError } = await supabase
      .from('vehicles')
      .update(changes)
      .eq('id', id)

    if (updateError) {
      setError(updateError.message)
    } else {
      setNotice(successMessage)
      await loadDashboard()
    }

    setBusyId('')
  }

  const handleDelete = async (vehicle: DashboardVehicle) => {
    if (!supabase || busyId) return

    const confirmed = window.confirm(
      `Delete ${vehicle.year} ${vehicle.make} ${vehicle.model}? This action cannot be undone.`,
    )

    if (!confirmed) return

    setBusyId(vehicle.id)
    setError('')
    setNotice('')

    const { data: images, error: imageError } = await supabase
      .from('vehicle_images')
      .select('path')
      .eq('vehicle_id', vehicle.id)

    if (imageError) {
      setError(imageError.message)
      setBusyId('')
      return
    }

    const paths = (images ?? []).map((image) => image.path)

    if (paths.length) {
      const { error: storageError } = await supabase
        .storage
        .from('vehicle-images')
        .remove(paths)

      if (storageError) {
        setError(`Could not remove vehicle photos: ${storageError.message}`)
        setBusyId('')
        return
      }
    }

    const { error: metadataError } = await supabase
      .from('vehicle_images')
      .delete()
      .eq('vehicle_id', vehicle.id)

    if (metadataError) {
      setError(metadataError.message)
      setBusyId('')
      return
    }

    const { error: deleteError } = await supabase
      .from('vehicles')
      .delete()
      .eq('id', vehicle.id)

    if (deleteError) {
      setError(deleteError.message)
    } else {
      setNotice('Vehicle deleted successfully.')
      await loadDashboard()
    }

    setBusyId('')
  }

  const formatPrice = (price: number | null) => {
    if (price === null) return 'Price on request'

    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      maximumFractionDigits: 0,
    }).format(price)
  }

  const filteredVehicles = vehicles.filter((vehicle) =>
    `${vehicle.year} ${vehicle.make} ${vehicle.model}`
      .toLowerCase()
      .includes(search.trim().toLowerCase()),
  )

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

        {notice && (
          <div
            role="status"
            className="mb-6 border border-[#78c995]/30 bg-[#064b2a] p-4 text-sm text-[#b8edc8]"
          >
            {notice}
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
                All vehicles
              </h2>
              <p className="mt-1 text-sm text-[#54745d]">
                Edit, update or remove your showroom listings.
              </p>
            </div>

            <Link
              to="/admin/vehicles/new"
              className="inline-flex items-center gap-2 bg-[#078243] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#003919]"
            >
              + Add vehicle
            </Link>
          </div>

          <div className="border-b border-[#cbdccc] p-5 sm:px-8">
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by make, model or year..."
              aria-label="Search inventory"
              className="w-full max-w-md border border-[#bfd3c2] bg-white px-4 py-3 text-sm text-[#123c24] outline-none focus:border-[#078243]"
            />
            <p className="mt-3 text-xs text-[#54745d]">
              Showing {filteredVehicles.length} of {vehicles.length} vehicles
            </p>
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
          ) : filteredVehicles.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#54745d]">
              No vehicles match your search.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[950px] text-left text-sm">
                <thead className="bg-[#d7e8d9] text-xs uppercase tracking-wider text-[#42644b]">
                  <tr>
                    <th className="px-6 py-4">Vehicle</th>
                    <th className="px-6 py-4">Price</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Featured</th>
                    <th className="px-6 py-4">Date added</th>
                    <th className="px-6 py-4">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredVehicles.map((vehicle, index) => (
                    <motion.tr
                      key={vehicle.id}
                      initial={reduceMotion ? false : { opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        duration: 0.4,
                        delay: reduceMotion ? 0 : Math.min(index * 0.04, 0.3),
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
                        <button
                          disabled={busyId === vehicle.id}
                          onClick={() =>
                            updateVehicle(
                              vehicle.id,
                              {
                                status:
                                  vehicle.status === 'available'
                                    ? 'sold'
                                    : 'available',
                              },
                              `Vehicle marked ${
                                vehicle.status === 'available'
                                  ? 'sold'
                                  : 'available'
                              }.`,
                            )
                          }
                          className={
                            vehicle.status === 'available'
                              ? 'inline-block bg-[#c9e8d0] px-3 py-1.5 text-xs font-semibold text-[#08723b] transition hover:bg-[#a9dbb5] disabled:opacity-50'
                              : 'inline-block bg-[#dce3dc] px-3 py-1.5 text-xs font-semibold text-[#53645a] transition hover:bg-[#c8d4c9] disabled:opacity-50'
                          }
                        >
                          {busyId === vehicle.id
                            ? 'Updating...'
                            : vehicle.status === 'available'
                              ? 'Available'
                              : 'Sold'}
                        </button>
                      </td>

                      <td className="px-6 py-5">
                        <button
                          disabled={busyId === vehicle.id}
                          onClick={() =>
                            updateVehicle(
                              vehicle.id,
                              { is_featured: !vehicle.is_featured },
                              vehicle.is_featured
                                ? 'Vehicle removed from featured listings.'
                                : 'Vehicle added to featured listings.',
                            )
                          }
                          className="text-xs font-semibold text-[#08723b] underline underline-offset-4 disabled:opacity-50"
                        >
                          {vehicle.is_featured ? '★ Featured' : '☆ Feature'}
                        </button>
                      </td>

                      <td className="px-6 py-5 text-[#54745d]">
                        {new Date(vehicle.created_at).toLocaleDateString()}
                      </td>

                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <Link
                            to={`/admin/vehicles/${vehicle.id}`}
                            className="font-semibold text-[#08723b] underline underline-offset-4 hover:text-[#003919]"
                          >
                            Edit
                          </Link>

                          <button
                            disabled={busyId === vehicle.id}
                            onClick={() => void handleDelete(vehicle)}
                            className="font-semibold text-red-700 underline underline-offset-4 hover:text-red-900 disabled:opacity-50"
                          >
                            Delete
                          </button>
                        </div>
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
