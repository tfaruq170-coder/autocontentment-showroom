import { useEffect, useState } from 'react'
import type { Vehicle, VehicleImage } from '../types/vehicle'
import { supabase } from './supabase'

export type VehicleWithImages = Vehicle & { vehicle_images: Pick<VehicleImage, 'path' | 'position'>[] }

export function imageUrls(vehicle: VehicleWithImages): string[] {
  if (!supabase) return []
  const bucket = supabase.storage.from('vehicle-images')
  return [...vehicle.vehicle_images].sort((a, b) => a.position - b.position).map((i) => bucket.getPublicUrl(i.path).data.publicUrl)
}

/** All vehicles, or only the one with the given id. */
export function useVehicles(id?: string) {
  const [vehicles, setVehicles] = useState<VehicleWithImages[]>([])
  const [loading, setLoading] = useState(Boolean(supabase))
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!supabase) return
    let query = supabase.from('vehicles').select('*, vehicle_images(path, position)').order('created_at', { ascending: false })
    if (id) query = query.eq('id', id)
    query.then(({ data, error }) => {
      setVehicles((data as VehicleWithImages[] | null) ?? [])
      setFailed(Boolean(error))
      setLoading(false)
    })
  }, [id])

  return { vehicles, loading, failed }
}
