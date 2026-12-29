import { useState } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router'
import { formatPrice } from '../lib/format'
import type { Vehicle } from '../types/vehicle'

export default function VehicleCard({ vehicle, src, delay }: { vehicle: Vehicle; src?: string; delay: number }) {
  const [loaded, setLoaded] = useState(false)
  const name = `${vehicle.year} ${vehicle.make} ${vehicle.model}`

  // Tilt follows a mouse pointer only; touch screens stay still.
  const tilt = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return
    const box = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--rx', `${((e.clientY - box.top) / box.height - 0.5) * -6}deg`)
    e.currentTarget.style.setProperty('--ry', `${((e.clientX - box.left) / box.width - 0.5) * 6}deg`)
  }
  const rest = (e: React.PointerEvent<HTMLElement>) => e.currentTarget.removeAttribute('style')
  const facts = [vehicle.mileage === null ? null : `${vehicle.mileage.toLocaleString()} km`, vehicle.transmission, vehicle.fuel].filter(Boolean)

  return (
    <motion.article
      initial={{ opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      <Link to={`/vehicles/${vehicle.id}`} className="vehicle-card" onPointerMove={tilt} onPointerLeave={rest}>
        <div className={`vehicle-image ${src && !loaded ? 'shimmer' : ''}`}>
          {src && <img src={src} alt={name} loading="lazy" className={loaded ? 'is-loaded' : ''} onLoad={() => setLoaded(true)} />}
          {vehicle.status === 'sold' && <span className="vehicle-tag">SOLD</span>}
        </div>
        <div className="vehicle-info">
          <div>
            <h3>{name}</h3>
            <p>{formatPrice(vehicle.price)}</p>
            {facts.length > 0 && <ul className="card-facts">{facts.map((f) => <li key={f}>{f}</li>)}</ul>}
          </div>
        </div>
      </Link>
    </motion.article>
  )
}
