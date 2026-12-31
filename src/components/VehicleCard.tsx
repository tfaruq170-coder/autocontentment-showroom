
import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Link } from 'react-router'
import { formatPrice } from '../lib/format'
import type { Vehicle } from '../types/vehicle'

export default function VehicleCard({
  vehicle,
  src,
  delay,
  priority = false,
}: {
  vehicle: Vehicle
  src?: string
  delay: number
  priority?: boolean
}) {
  const [failed, setFailed] = useState(false)
  const reduceMotion = useReducedMotion()

  const name = `${vehicle.year} ${vehicle.make} ${vehicle.model}`

  const facts = [
    vehicle.mileage === null
      ? null
      : `${vehicle.mileage.toLocaleString()} km`,
    vehicle.transmission,
    vehicle.fuel,
  ].filter(Boolean)

  return (
    <motion.article
      className="ac-inventory-card"
      initial={reduceMotion ? false : { opacity: 0, y: 35 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{
        duration: reduceMotion ? 0 : 0.7,
        delay: reduceMotion ? 0 : Math.min(delay, 0.2),
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      <Link
        to={`/vehicles/${vehicle.id}`}
        className="ac-inventory-link"
      >
        <div className="ac-inventory-image">
          {src && !failed ? (
            <motion.img
              src={src}
              alt={name}
              loading={priority ? 'eager' : 'lazy'}
              fetchPriority={priority ? 'high' : 'auto'}
              decoding="async"
              onError={() => setFailed(true)}
              initial={reduceMotion ? false : { scale: 1.08 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true }}
              transition={{
                duration: 1.1,
                ease: [0.22, 1, 0.36, 1],
              }}
              whileHover={
                reduceMotion ? undefined : { scale: 1.06 }
              }
              style={{
                display: 'block',
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                opacity: 1,
              }}
            />
          ) : (
            <div className="ac-inventory-image-fallback">
              Vehicle photograph unavailable
            </div>
          )}

          <div className="ac-inventory-image-shade" />

          <span className="ac-inventory-type">
            {vehicle.body_type === 'suv' ? 'SUV' : 'Car'}
          </span>

          {vehicle.status === 'sold' && (
            <span className="ac-inventory-sold">SOLD</span>
          )}

          <span className="ac-inventory-image-hint">
            Explore vehicle <span>↗</span>
          </span>
        </div>

        <div className="ac-inventory-details">
          <div className="ac-inventory-heading">
            <div className="ac-inventory-name">
              <p className="ac-inventory-brand">
                {vehicle.make}
              </p>
              <h3>{vehicle.model}</h3>
            </div>

            <p className="ac-inventory-price">
              {formatPrice(vehicle.price)}
            </p>
          </div>

          <p className="ac-inventory-specs">
            {vehicle.year}
            {facts.length > 0 && ` / ${facts.join(' / ')}`}
          </p>

          <span className="ac-inventory-line" />
        </div>
      </Link>
    </motion.article>
  )
}
