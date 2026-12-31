
import { useEffect, useState } from 'react'
import type { Vehicle, VehicleImage } from '../types/vehicle'
import { supabase } from './supabase'

export type VehicleWithImages = Vehicle & {
  vehicle_images: Pick<VehicleImage, 'path' | 'position'>[]
}

export function imageUrls(vehicle: VehicleWithImages): string[] {
  if (!supabase) return []

  const bucket = supabase.storage.from('vehicle-images')

  return [...vehicle.vehicle_images]
    .sort((a, b) => a.position - b.position)
    .map((image) => bucket.getPublicUrl(image.path).data.publicUrl)
}

/** Fetch available vehicles, or a specific vehicle by ID. */
export function useVehicles(id?: string) {
  const [vehicles, setVehicles] = useState<VehicleWithImages[]>([])
  const [loading, setLoading] = useState(Boolean(supabase))
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!supabase) {
      setLoading(false)
      return
    }

    let active = true

    async function fetchVehicles() {
      setLoading(true)
      setFailed(false)

      let query = supabase!
        .from('vehicles')
        .select('*, vehicle_images(path, position)')
        .order('created_at', { ascending: false })

      if (id) {
        query = query.eq('id', id)
      } else {
        query = query.eq('status', 'available')
      }

      const { data, error } = await query

      if (!active) return

      setVehicles((data as VehicleWithImages[] | null) ?? [])
      setFailed(Boolean(error))
      setLoading(false)
    }

    fetchVehicles()

    return () => {
      active = false
    }
  }, [id])

  return { vehicles, loading, failed }
}
