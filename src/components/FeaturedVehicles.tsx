import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import type { Vehicle, VehicleImage } from '../types/vehicle'
import VehicleCard from './VehicleCard'

type Featured = Vehicle & { vehicle_images: Pick<VehicleImage, 'path' | 'position'>[] }

export default function FeaturedVehicles() {
  const [vehicles, setVehicles] = useState<Featured[]>([])
  const [state, setState] = useState<'loading' | 'ready' | 'error'>(supabase ? 'loading' : 'ready')

  useEffect(() => {
    supabase
      ?.from('vehicles')
      .select('*, vehicle_images(path, position)')
      .eq('is_featured', true)
      .order('created_at', { ascending: false })
      .limit(6)
      .then(({ data, error }) => {
        setVehicles((data as Featured[] | null) ?? [])
        setState(error ? 'error' : 'ready')
      })
  }, [])

  if (state === 'loading') {
    return (
      <div className="vehicle-grid" aria-label="Loading vehicles">
        {[0, 1, 2].map((i) => <div key={i} className="vehicle-image shimmer" />)}
      </div>
    )
  }
  if (state === 'error') return <p>We couldn’t load the vehicles. Please refresh the page.</p>
  if (!vehicles.length) return <p>New arrivals are on the way. Contact us to ask what’s available.</p>

  return (
    <div className="vehicle-grid">
      {vehicles.map((vehicle, i) => {
        const cover = [...vehicle.vehicle_images].sort((a, b) => a.position - b.position)[0]
        const src = cover && supabase?.storage.from('vehicle-images').getPublicUrl(cover.path).data.publicUrl
        return <VehicleCard key={vehicle.id} vehicle={vehicle} src={src} delay={(i % 3) * 0.12} />
      })}
    </div>
  )
}
