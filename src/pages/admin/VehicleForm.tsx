
import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { motion, useReducedMotion } from 'framer-motion'
import logo from '../../assets/logo.png'
import { supabase } from '../../lib/supabase'
import type { BodyType, Condition, VehicleStatus } from '../../types/vehicle'

type ExistingImage = {
  id: string
  path: string
  url: string
}

type FormData = {
  make: string
  model: string
  year: string
  price: string
  body_type: BodyType
  condition: Condition
  mileage: string
  transmission: string
  fuel: string
  colour: string
  description: string
  status: VehicleStatus
  is_featured: boolean
}

const initialForm: FormData = {
  make: '',
  model: '',
  year: '',
  price: '',
  body_type: 'car',
  condition: 'foreign_used',
  mileage: '',
  transmission: '',
  fuel: '',
  colour: '',
  description: '',
  status: 'available',
  is_featured: false,
}

const ease = [0.22, 1, 0.36, 1] as const

async function compressImage(file: File): Promise<Blob> {
  const imageUrl = URL.createObjectURL(file)

  try {
    const image = new Image()

    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve()
      image.onerror = () => reject(new Error(`Could not read ${file.name}`))
      image.src = imageUrl
    })

    const maxDimension = 1600
    const scale = Math.min(
      1,
      maxDimension / Math.max(image.width, image.height),
    )

    const canvas = document.createElement('canvas')
    canvas.width = Math.round(image.width * scale)
    canvas.height = Math.round(image.height * scale)

    const context = canvas.getContext('2d')

    if (!context) {
      throw new Error('Image compression is not supported by this browser.')
    }

    context.drawImage(image, 0, 0, canvas.width, canvas.height)

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, 'image/webp', 0.78)
    })

    if (!blob) {
      throw new Error(`Could not compress ${file.name}`)
    }

    return blob
  } finally {
    URL.revokeObjectURL(imageUrl)
  }
}

export default function VehicleForm() {
  const navigate = useNavigate()
  const { id } = useParams()
  const reduceMotion = useReducedMotion()
  const isEditing = Boolean(id)

  const [form, setForm] = useState<FormData>(initialForm)
  const [newImages, setNewImages] = useState<File[]>([])
  const [existingImages, setExistingImages] = useState<ExistingImage[]>([])
  const [removedImages, setRemovedImages] = useState<ExistingImage[]>([])
  const [loading, setLoading] = useState(isEditing)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    let active = true

    async function checkAdminAndLoad() {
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

      if (!isEditing || !id) {
        if (active) setLoading(false)
        return
      }

      const { data: vehicle, error: vehicleError } = await supabase
        .from('vehicles')
        .select('*, vehicle_images(id, path, position)')
        .eq('id', id)
        .single()

      if (!active) return

      if (vehicleError || !vehicle) {
        setError(vehicleError?.message ?? 'Vehicle could not be found.')
        setLoading(false)
        return
      }

      setForm({
        make: vehicle.make ?? '',
        model: vehicle.model ?? '',
        year: String(vehicle.year ?? ''),
        price: vehicle.price === null ? '' : String(vehicle.price),
        body_type: vehicle.body_type,
        condition: vehicle.condition,
        mileage: vehicle.mileage === null ? '' : String(vehicle.mileage),
        transmission: vehicle.transmission ?? '',
        fuel: vehicle.fuel ?? '',
        colour: vehicle.colour ?? '',
        description: vehicle.description ?? '',
        status: vehicle.status,
        is_featured: vehicle.is_featured ?? false,
      })

      const storage = supabase.storage.from('vehicle-images')

      const images = [...(vehicle.vehicle_images ?? [])]
        .sort((a, b) => a.position - b.position)
        .map((image) => ({
          id: image.id,
          path: image.path,
          url: storage.getPublicUrl(image.path).data.publicUrl,
        }))

      setExistingImages(images)
      setLoading(false)
    }

    void checkAdminAndLoad()

    return () => {
      active = false
    }
  }, [id, isEditing, navigate])

  const updateField = <K extends keyof FormData>(
    field: K,
    value: FormData[K],
  ) => {
    setForm((current) => ({ ...current, [field]: value }))
  }

  const handleImageSelection = (files: FileList | null) => {
    if (!files) return

    const selected = Array.from(files)
    const validImages = selected.filter((file) =>
      ['image/jpeg', 'image/png', 'image/webp', 'image/avif'].includes(file.type),
    )

    if (validImages.length !== selected.length) {
      setError('Please select JPEG, PNG, WebP or AVIF images only.')
    } else {
      setError('')
    }

    setNewImages((current) => [...current, ...validImages].slice(0, 12))
  }

  const removeNewImage = (index: number) => {
    setNewImages((current) => current.filter((_, i) => i !== index))
  }

  const removeExistingImage = (image: ExistingImage) => {
    setExistingImages((current) =>
      current.filter((item) => item.id !== image.id),
    )
    setRemovedImages((current) => [...current, image])
  }

  const restoreExistingImage = (image: ExistingImage) => {
    setRemovedImages((current) =>
      current.filter((item) => item.id !== image.id),
    )
    setExistingImages((current) => [...current, image])
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (!supabase) {
      setError('Supabase configuration is missing.')
      return
    }

    if (!form.make.trim() || !form.model.trim() || !form.year) {
      setError('Please enter the vehicle make, model and year.')
      return
    }

    const year = Number(form.year)
    const price = form.price.trim() ? Number(form.price) : null
    const mileage = form.mileage.trim() ? Number(form.mileage) : null

    if (!Number.isInteger(year) || year < 1900 || year > 2100) {
      setError('Please enter a valid vehicle year.')
      return
    }

    if (price !== null && (!Number.isFinite(price) || price < 0)) {
      setError('Please enter a valid vehicle price.')
      return
    }

    if (mileage !== null && (!Number.isFinite(mileage) || mileage < 0)) {
      setError('Please enter a valid mileage.')
      return
    }

    if (existingImages.length + newImages.length > 12) {
      setError('You can keep a maximum of 12 vehicle images.')
      return
    }

    setSaving(true)

    try {
      const vehicleData = {
        make: form.make.trim(),
        model: form.model.trim(),
        year,
        price,
        body_type: form.body_type,
        condition: form.condition,
        mileage,
        transmission: form.transmission.trim() || null,
        fuel: form.fuel.trim() || null,
        colour: form.colour.trim() || null,
        description: form.description.trim() || null,
        status: form.status,
        is_featured: form.is_featured,
      }

      let vehicleId = id

      if (isEditing && id) {
        const { error: updateError } = await supabase
          .from('vehicles')
          .update(vehicleData)
          .eq('id', id)

        if (updateError) throw updateError
      } else {
        const { data, error: insertError } = await supabase
          .from('vehicles')
          .insert(vehicleData)
          .select('id')
          .single()

        if (insertError) throw insertError
        vehicleId = data.id
      }

      if (!vehicleId) throw new Error('Could not identify the vehicle.')

      if (removedImages.length > 0) {
        const { error: deleteError } = await supabase
          .from('vehicle_images')
          .delete()
          .in('id', removedImages.map((image) => image.id))

        if (deleteError) throw deleteError

        const { error: storageError } = await supabase.storage
          .from('vehicle-images')
          .remove(removedImages.map((image) => image.path))

        if (storageError) throw storageError
      }

      if (newImages.length > 0) {
        const uploadedRecords: {
          vehicle_id: string
          path: string
          position: number
        }[] = []

        for (let index = 0; index < newImages.length; index++) {
          const file = newImages[index]
          const compressed = await compressImage(file)
          const fileName = `${crypto.randomUUID()}.webp`
          const path = `${vehicleId}/${fileName}`

          const { error: uploadError } = await supabase.storage
            .from('vehicle-images')
            .upload(path, compressed, {
              contentType: 'image/webp',
              upsert: false,
            })

          if (uploadError) throw uploadError

          uploadedRecords.push({
            vehicle_id: vehicleId,
            path,
            position: existingImages.length + index,
          })
        }

        const { error: imageInsertError } = await supabase
          .from('vehicle_images')
          .insert(uploadedRecords)

        if (imageInsertError) throw imageInsertError
      }

      setSuccess(
        isEditing
          ? 'Vehicle updated successfully.'
          : 'Vehicle added successfully.',
      )

      navigate('/admin', {
        replace: true,
        state: {
          message: isEditing
            ? 'Vehicle updated successfully.'
            : 'Vehicle added successfully.',
        },
      })
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong while saving the vehicle.',
      )
    } finally {
      setSaving(false)
    }
  }

  const inputClass =
    'mt-2 w-full border border-[#cbdccc] bg-white px-4 py-3 text-sm text-[#123c24] outline-none transition focus:border-[#078243] focus:ring-2 focus:ring-[#078243]/15'

  const labelClass =
    'block text-xs font-bold uppercase tracking-[0.13em] text-[#42644b]'

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#002b13] text-[#b8d9c2]">
        Loading vehicle form...
      </main>
    )
  }

  return (
    <main className="min-h-screen overflow-hidden bg-[#002b13] text-white">
      <motion.header
        initial={reduceMotion ? false : { opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease }}
        className="border-b border-white/10 bg-[#00230f]"
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <Link to="/admin" aria-label="Back to dashboard">
            <img
              src={logo}
              alt="AutoContentment"
              className="h-16 w-auto max-w-[220px] object-contain object-left"
            />
          </Link>

          <Link
            to="/admin"
            className="border border-white/30 px-5 py-2.5 text-sm transition hover:border-[#78c995] hover:bg-[#78c995] hover:text-[#002b13]"
          >
            Back to dashboard
          </Link>
        </div>
      </motion.header>

      <div className="mx-auto max-w-5xl px-5 py-10 sm:py-14">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease }}
          className="mb-8"
        >
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-[#78c995]">
            Inventory management
          </p>

          <h1 className="font-display text-3xl text-white sm:text-4xl">
            {isEditing ? 'Edit vehicle' : 'Add a vehicle'}
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-7 text-[#b8d1bf]">
            {isEditing
              ? 'Update the vehicle details and manage its showroom photos.'
              : 'Add a new automobile to your digital showroom.'}
          </p>
        </motion.div>

        {error && (
          <div
            role="alert"
            className="mb-6 border border-red-300/30 bg-red-950/40 p-4 text-sm text-red-200"
          >
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 border border-green-300/30 bg-green-950/40 p-4 text-sm text-green-200">
            {success}
          </div>
        )}

        <motion.form
          onSubmit={handleSubmit}
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.1, ease }}
          className="space-y-7"
        >
          <section className="bg-[#e7f1e8] p-6 text-[#123c24] sm:p-8">
            <div className="mb-7">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#078243]">
                01 — Vehicle information
              </p>
              <h2 className="mt-2 text-2xl font-semibold text-[#003919]">
                Basic details
              </h2>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <label className={labelClass}>
                Make *
                <input
                  className={inputClass}
                  value={form.make}
                  onChange={(e) => updateField('make', e.target.value)}
                  placeholder="e.g. Toyota"
                  required
                />
              </label>

              <label className={labelClass}>
                Model *
                <input
                  className={inputClass}
                  value={form.model}
                  onChange={(e) => updateField('model', e.target.value)}
                  placeholder="e.g. Camry"
                  required
                />
              </label>

              <label className={labelClass}>
                Year *
                <input
                  className={inputClass}
                  type="number"
                  min="1900"
                  max="2100"
                  value={form.year}
                  onChange={(e) => updateField('year', e.target.value)}
                  placeholder="e.g. 2022"
                  required
                />
              </label>

              <label className={labelClass}>
                Price (₦)
                <input
                  className={inputClass}
                  type="number"
                  min="0"
                  step="1"
                  value={form.price}
                  onChange={(e) => updateField('price', e.target.value)}
                  placeholder="Leave blank for price on request"
                />
              </label>

              <label className={labelClass}>
                Vehicle type
                <select
                  className={inputClass}
                  value={form.body_type}
                  onChange={(e) =>
                    updateField('body_type', e.target.value as BodyType)
                  }
                >
                  <option value="car">Car</option>
                  <option value="suv">SUV</option>
                </select>
              </label>

              <label className={labelClass}>
                Condition
                <select
                  className={inputClass}
                  value={form.condition}
                  onChange={(e) =>
                    updateField('condition', e.target.value as Condition)
                  }
                >
                  <option value="brand_new">Brand New</option>
                  <option value="foreign_used">Foreign Used</option>
                  <option value="nigerian_used">Nigerian Used</option>
                </select>
              </label>

              <label className={labelClass}>
                Mileage (km)
                <input
                  className={inputClass}
                  type="number"
                  min="0"
                  value={form.mileage}
                  onChange={(e) => updateField('mileage', e.target.value)}
                  placeholder="e.g. 45000"
                />
              </label>

              <label className={labelClass}>
                Transmission
                <input
                  className={inputClass}
                  value={form.transmission}
                  onChange={(e) =>
                    updateField('transmission', e.target.value)
                  }
                  placeholder="e.g. Automatic"
                />
              </label>

              <label className={labelClass}>
                Fuel type
                <input
                  className={inputClass}
                  value={form.fuel}
                  onChange={(e) => updateField('fuel', e.target.value)}
                  placeholder="e.g. Petrol"
                />
              </label>

              <label className={labelClass}>
                Colour
                <input
                  className={inputClass}
                  value={form.colour}
                  onChange={(e) => updateField('colour', e.target.value)}
                  placeholder="e.g. Black"
                />
              </label>
            </div>

            <label className={`${labelClass} mt-6`}>
              Vehicle description
              <textarea
                className={`${inputClass} min-h-32 resize-y`}
                value={form.description}
                onChange={(e) => updateField('description', e.target.value)}
                placeholder="Describe the vehicle, its features and condition..."
              />
            </label>
          </section>

          <section className="bg-[#e7f1e8] p-6 text-[#123c24] sm:p-8">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#078243]">
              02 — Vehicle photography
            </p>

            <h2 className="mt-2 text-2xl font-semibold text-[#003919]">
              Upload vehicle photos
            </h2>

            <p className="mt-2 text-sm leading-6 text-[#54745d]">
              Select up to 12 photos. Images are automatically resized and
              compressed to WebP before uploading.
            </p>

            <label className="mt-6 flex cursor-pointer flex-col items-center justify-center border-2 border-dashed border-[#9dbda5] bg-white px-5 py-10 text-center transition hover:border-[#078243] hover:bg-[#f5faf5]">
              <span className="text-3xl text-[#078243]">+</span>
              <span className="mt-3 text-sm font-semibold text-[#003919]">
                Choose vehicle photos
              </span>
              <span className="mt-2 text-xs text-[#54745d]">
                JPEG, PNG, WebP or AVIF
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                multiple
                className="hidden"
                onChange={(e) => {
                  handleImageSelection(e.target.files)
                  e.target.value = ''
                }}
              />
            </label>

            {(existingImages.length > 0 || newImages.length > 0) && (
              <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
                {existingImages.map((image) => (
                  <div key={image.id} className="relative">
                    <img
                      src={image.url}
                      alt="Existing vehicle"
                      className="h-36 w-full object-cover"
                      loading="lazy"
                    />
                    <button
                      type="button"
                      onClick={() => removeExistingImage(image)}
                      className="absolute right-2 top-2 bg-red-700 px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      Remove
                    </button>
                    <span className="mt-1 block text-xs text-[#54745d]">
                      Existing photo
                    </span>
                  </div>
                ))}

                {newImages.map((file, index) => (
                  <div key={`${file.name}-${index}`} className="relative">
                    <img
                      src={URL.createObjectURL(file)}
                      alt={file.name}
                      className="h-36 w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeNewImage(index)}
                      className="absolute right-2 top-2 bg-red-700 px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      Remove
                    </button>
                    <span className="mt-1 block truncate text-xs text-[#54745d]">
                      {file.name}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <p className="mt-4 text-xs text-[#54745d]">
              {existingImages.length + newImages.length} of 12 photos selected
            </p>

            {removedImages.length > 0 && (
              <div className="mt-4 space-y-2">
                <p className="text-xs font-semibold text-[#54745d]">
                  Photos marked for removal
                </p>
                {removedImages.map((image) => (
                  <div
                    key={image.id}
                    className="flex items-center justify-between gap-3 text-xs"
                  >
                    <span>Existing photo</span>
                    <button
                      type="button"
                      onClick={() => restoreExistingImage(image)}
                      className="font-semibold text-[#078243] underline"
                    >
                      Restore
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="bg-[#e7f1e8] p-6 text-[#123c24] sm:p-8">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#078243]">
              03 — Showroom settings
            </p>

            <h2 className="mt-2 text-2xl font-semibold text-[#003919]">
              Listing preferences
            </h2>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <label className={labelClass}>
                Availability
                <select
                  className={inputClass}
                  value={form.status}
                  onChange={(e) =>
                    updateField('status', e.target.value as VehicleStatus)
                  }
                >
                  <option value="available">Available</option>
                  <option value="sold">Sold</option>
                </select>
              </label>

              <label className="flex cursor-pointer items-center gap-3 border border-[#cbdccc] bg-white p-4">
                <input
                  type="checkbox"
                  checked={form.is_featured}
                  onChange={(e) =>
                    updateField('is_featured', e.target.checked)
                  }
                  className="h-5 w-5 accent-[#078243]"
                />
                <span>
                  <span className="block text-sm font-semibold text-[#003919]">
                    Featured vehicle
                  </span>
                  <span className="mt-1 block text-xs text-[#54745d]">
                    Display in the featured section.
                  </span>
                </span>
              </label>
            </div>
          </section>

          <div className="flex flex-wrap items-center justify-end gap-4 pb-8">
            <Link
              to="/admin"
              className="border border-white/30 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Cancel
            </Link>

            <motion.button
              type="submit"
              disabled={saving}
              whileHover={reduceMotion || saving ? undefined : { y: -2 }}
              whileTap={reduceMotion || saving ? undefined : { scale: 0.98 }}
              className="bg-[#78c995] px-8 py-3.5 text-sm font-bold text-[#002b13] transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving
                ? 'Saving vehicle...'
                : isEditing
                  ? 'Save changes'
                  : 'Add vehicle'}
            </motion.button>
          </div>
        </motion.form>
      </div>
    </main>
  )
}
