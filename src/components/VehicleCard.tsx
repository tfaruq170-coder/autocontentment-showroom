
import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Link } from 'react-router'
import { formatPrice } from '../lib/format'
import type { Vehicle } from '../types/vehicle'

export default function VehicleCard({
  vehicle,
  src,
  delay,
}: {
  vehicle: Vehicle
  src?: string
  delay: number
}) {
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)
  const reduceMotion = useReducedMotion()

  const name = `${vehicle.year} ${vehicle.make} ${vehicle.model}`

  const tilt = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse' || reduceMotion) return

    const box = e.currentTarget.getBoundingClientRect()

    e.currentTarget.style.setProperty(
      '--rx',
      `${((e.clientY - box.top) / box.height - 0.5) * -4}deg`,
    )

    e.currentTarget.style.setProperty(
      '--ry',
      `${((e.clientX - box.left) / box.width - 0.5) * 4}deg`,
    )
  }

  const rest = (e: React.PointerEvent<HTMLElement>) => {
    e.currentTarget.removeAttribute('style')
  }

  const facts = [
    vehicle.mileage === null
      ? null
      : `${vehicle.mileage.toLocaleString()} km`,
    vehicle.transmission,
    vehicle.fuel,
  ].filter(Boolean)

  return (
    <motion.article
      initial={reduceMotion ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: reduceMotion ? 0 : 0.45,
        delay: reduceMotion ? 0 : Math.min(delay, 0.2),
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      <Link
        to={`/vehicles/${vehicle.id}`}
        className="vehicle-card"
        onPointerMove={tilt}
        onPointerLeave={rest}
      >
        <div
          className={`vehicle-image ${
            src && !loaded && !failed ? 'shimmer' : ''
          }`}
        >
          {src && !failed ? (
            <img
              src={src}
              alt={name}
              loading="lazy"
              decoding="async"
              fetchPriority="low"
              className={loaded ? 'is-loaded' : ''}
              onLoad={() => setLoaded(true)}
              onError={() => setFailed(true)}
            />
          ) : (
            <div className="flex h-full min-h-[220px] items-center justify-center bg-[#e7f1e8] text-sm text-[#54745d]">
              Vehicle image unavailable
            </div>
          )}

          {vehicle.status === 'sold' && (
            <span className="vehicle-tag">SOLD</span>
          )}
        </div>

        <div className="vehicle-info">
          <div>
            <h3>{name}</h3>
            <p>{formatPrice(vehicle.price)}</p>

            {facts.length > 0 && (
              <ul className="card-facts">
                {facts.map((fact) => (
                  <li key={fact}>{fact}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </Link>
    </motion.article>
  )
}
