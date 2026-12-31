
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
  mileage: number | null
  transmission: string | null
  fuel: string | null
  created_at: string
  vehicle_images: {
    path: string
    position: number
  }[]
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
          .select(`
            id,
            make,
            model,
            year,
            price,
            status,
            is_featured,
            mileage,
            transmission,
            fuel,
            created_at,
            vehicle_images(path, position)
          `)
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
      `Are you sure you want to permanently delete ${vehicle.year} ${vehicle.make} ${vehicle.model}? This cannot be undone.`,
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

    // Delete the vehicle record first to avoid leaving a broken listing
    // if the Storage cleanup fails.
    const { error: deleteError } = await supabase
      .from('vehicles')
      .delete()
      .eq('id', vehicle.id)

    if (deleteError) {
      setError(deleteError.message)
      setBusyId('')
      return
    }

    if (paths.length) {
      const { error: storageError } = await supabase
        .storage
        .from('vehicle-images')
        .remove(paths)

      if (storageError) {
        setNotice(
          'Vehicle deleted, but some uploaded photos may need manual cleanup.',
        )
      } else {
        setNotice('Vehicle and its photos deleted successfully.')
      }
    } else {
      setNotice('Vehicle deleted successfully.')
    }

    await loadDashboard()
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

  const getImageUrl = (path: string) => {
    if (!supabase) return ''

    return supabase.storage
      .from('vehicle-images')
      .getPublicUrl(path).data.publicUrl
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
                Manage your vehicles, photos and availability.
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
            <div className="grid grid-cols-1 gap-6 p-5 sm:grid-cols-2 sm:p-7 lg:grid-cols-3">
              {filteredVehicles.map((vehicle, index) => {
                const sortedImages = [...(vehicle.vehicle_images ?? [])].sort(
                  (a, b) => a.position - b.position,
                )

                const image = sortedImages[0]
                  ? getImageUrl(sortedImages[0].path)
                  : ''

                const specifications = [
                  vehicle.mileage !== null
                    ? `Mileage: ${vehicle.mileage.toLocaleString()} km`
                    : null,
                  vehicle.transmission
                    ? `Transmission: ${vehicle.transmission}`
                    : null,
                  vehicle.fuel ? `Fuel: ${vehicle.fuel}` : null,
                ].filter(Boolean)

                return (
                  <motion.article
                    key={vehicle.id}
                    initial={reduceMotion ? false : { opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.5,
                      delay: reduceMotion ? 0 : Math.min(index * 0.06, 0.3),
                      ease,
                    }}
                    className="overflow-hidden border border-[#cbdccc] bg-white shadow-sm transition-shadow duration-300 hover:shadow-lg"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden bg-[#dce8de]">
                      {image ? (
                        <img
                          src={image}
                          alt={`${vehicle.year} ${vehicle.make} ${vehicle.model}`}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center px-4 text-center text-sm text-[#54745d]">
                          No vehicle photograph available
                        </div>
                      )}

                      <span
                        className={
                          vehicle.status === 'available'
                            ? 'absolute left-4 top-4 bg-[#003919]/85 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-white'
                            : 'absolute left-4 top-4 bg-[#333c35]/90 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-white'
                        }
                      >
                        {vehicle.status}
                      </span>

                      {vehicle.is_featured && (
                        <span className="absolute right-4 top-4 bg-[#78c995] px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-[#002b13]">
                          ★ Featured
                        </span>
                      )}

                      <span className="absolute bottom-0 left-0 h-1 w-full bg-[#078243]" />
                    </div>

                    <div className="p-5 sm:p-6">
                      <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.22em] text-[#078243]">
                        {vehicle.year} / {vehicle.status === 'sold' ? 'Sold vehicle' : 'Showroom inventory'}
                      </p>

                      <h3 className="font-display text-2xl leading-tight text-[#003919]">
                        {vehicle.make} {vehicle.model}
                      </h3>

                      <p className="mt-4 text-xl font-semibold text-[#078243]">
                        {formatPrice(vehicle.price)}
                      </p>

                      {specifications.length > 0 && (
                        <div className="mt-5 space-y-2 border-y border-[#dce8de] py-4 text-xs leading-relaxed text-[#607565]">
                          {specifications.map((specification) => (
                            <p key={specification}>{specification}</p>
                          ))}
                        </div>
                      )}

                      <div className="mt-5 grid grid-cols-2 gap-3">
                        <Link
                          to={`/admin/vehicles/${vehicle.id}`}
                          className="flex min-h-11 items-center justify-center border border-[#078243] px-3 text-center text-[10px] font-bold uppercase tracking-[0.13em] text-[#078243] transition hover:bg-[#078243] hover:text-white"
                        >
                          Edit vehicle
                        </Link>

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
                              vehicle.status === 'available'
                                ? 'Vehicle marked as sold.'
                                : 'Vehicle marked as available.',
                            )
                          }
                          className="min-h-11 border border-[#003919] px-3 text-[10px] font-bold uppercase tracking-[0.13em] text-[#003919] transition hover:bg-[#003919] hover:text-white disabled:opacity-50"
                        >
                          {busyId === vehicle.id
                            ? 'Updating...'
                            : vehicle.status === 'available'
                              ? 'Mark sold'
                              : 'Mark available'}
                        </button>
                      </div>

                      <button
                        disabled={busyId === vehicle.id}
                        onClick={() => void handleDelete(vehicle)}
                        className="mt-3 min-h-11 w-full border border-[#b75b5b]/50 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-[#a74747] transition hover:border-[#a74747] hover:bg-[#a74747] hover:text-white disabled:opacity-50"
                      >
                        {busyId === vehicle.id ? 'Please wait...' : 'Delete vehicle'}
                      </button>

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
                        className="mt-4 w-full text-center text-xs font-semibold text-[#078243] underline underline-offset-4 disabled:opacity-50"
                      >
                        {vehicle.is_featured
                          ? '★ Remove from featured'
                          : '☆ Feature this vehicle'}
                      </button>
                    </div>
                  </motion.article>
                )
              })}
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
