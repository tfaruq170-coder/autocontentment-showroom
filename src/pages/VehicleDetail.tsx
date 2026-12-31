
import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Link, useParams } from 'react-router'
import Lightbox from '../components/Lightbox'
import WhatsAppButton from '../components/WhatsAppButton'
import { formatPrice } from '../lib/format'
import { imageUrls, useVehicles } from '../lib/vehicles'

const conditions = {
  brand_new: 'Brand new',
  foreign_used: 'Foreign used',
  nigerian_used: 'Nigerian used',
}

export default function VehicleDetail() {
  const { id } = useParams()
  const { vehicles, loading } = useVehicles(id)
  const [index, setIndex] = useState(0)
  const [zoom, setZoom] = useState(false)

  if (loading) {
    return (
      <div className="container page-body">
        <div className="ac-detail-loading shimmer" />
      </div>
    )
  }

  const vehicle = vehicles[0]

  if (!vehicle) {
    return (
      <div className="container page-body">
        <h1>This vehicle isn't available</h1>
        <Link to="/showroom" className="text-link">
          ← Back to Showroom
        </Link>
      </div>
    )
  }

  const images = imageUrls(vehicle)
  const name = `${vehicle.year} ${vehicle.make} ${vehicle.model}`

  const step = (by: number) => {
    if (!images.length) return
    setIndex((current) => (current + by + images.length) % images.length)
  }

  const specs = [
    ['Condition', conditions[vehicle.condition]],
    ['Body type', vehicle.body_type === 'suv' ? 'SUV' : 'Car'],
    ['Mileage', vehicle.mileage === null ? null : `${vehicle.mileage.toLocaleString()} km`],
    ['Transmission', vehicle.transmission],
    ['Fuel', vehicle.fuel],
    ['Colour', vehicle.colour],
  ]

  return (
    <article className="ac-detail-page">

      {/* MAIN VEHICLE HERO */}

      <section className="ac-detail-hero">

        {images[0] ? (
          <motion.img
            src={images[0]}
            alt={name}
            className="ac-detail-hero-image"
            initial={{ scale: 1.08, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
          />
        ) : (
          <div className="ac-detail-no-image">
            Photograph unavailable
          </div>
        )}

        <div className="ac-detail-hero-overlay" />

        <div className="ac-detail-hero-content">

          <Link
            to="/showroom"
            className="ac-detail-back"
          >
            ← Back to Showroom
          </Link>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 0.8 }}
          >
            <p className="ac-detail-eyebrow">
              {vehicle.make} / {vehicle.body_type.toUpperCase()}
            </p>

            <h1>{name}</h1>

            <p className="ac-detail-hero-specs">
              {vehicle.year}
              {vehicle.mileage !== null && ` / ${vehicle.mileage.toLocaleString()} km`}
              {vehicle.transmission && ` / ${vehicle.transmission}`}
              {vehicle.fuel && ` / ${vehicle.fuel}`}
            </p>

            <p className="ac-detail-hero-price">
              {formatPrice(vehicle.price)}
            </p>

            {vehicle.status === 'sold' && (
              <span className="ac-detail-sold">SOLD</span>
            )}
          </motion.div>

        </div>

        {images.length > 0 && (
          <button
            type="button"
            className="ac-detail-view-hero"
            onClick={() => {
              setIndex(0)
              setZoom(true)
            }}
          >
            Expand photograph ↗
          </button>
        )}

      </section>

      {/* PRICE AND VEHICLE SPECIFICATIONS */}

      <section className="ac-detail-information">

        <div className="ac-detail-info-heading">
          <div>
            <p className="ac-detail-eyebrow">Vehicle overview</p>
            <h2>Discover the details</h2>
          </div>

          <div className="ac-detail-price-block">
            <span>Asking price</span>
            <strong>{formatPrice(vehicle.price)}</strong>
          </div>
        </div>

        <div className="ac-detail-spec-grid">
          {specs.filter(([, value]) => value).map(([label, value]) => (
            <div className="ac-detail-spec" key={label}>
              <span>{label}</span>
              <strong>{value}</strong>
            </div>
          ))}
        </div>

        {vehicle.description && (
          <div className="ac-detail-story">
            <p className="ac-detail-eyebrow">Its story</p>
            <p>{vehicle.description}</p>
          </div>
        )}

        <WhatsAppButton
          message={`Hello AutoContentment, ${
            vehicle.status === 'sold'
              ? 'I saw that this vehicle is sold and would like something similar to'
              : 'I am interested in'
          } the ${name}: ${window.location.href}`}
          label={vehicle.status === 'sold' ? 'Ask about a similar car' : 'Enquire about this vehicle'}
        />

      </section>

      {/* VEHICLE PHOTO GALLERY */}

      {images.length > 1 && (
        <section className="ac-detail-gallery">

          <div className="ac-detail-gallery-heading">
            <div>
              <p className="ac-detail-eyebrow">A closer look</p>
              <h2>Vehicle gallery</h2>
            </div>

            <span>{String(images.length).padStart(2, '0')} photographs</span>
          </div>

          <div className="ac-detail-photo-grid">

            {images.map((src, i) => (
              <motion.button
                key={src}
                type="button"
                className={`ac-detail-photo ${i === 0 ? 'ac-detail-photo-featured' : ''}`}
                onClick={() => {
                  setIndex(i)
                  setZoom(true)
                }}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.7,
                  delay: (i % 3) * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <img
                  src={src}
                  alt={`${name} photograph ${i + 1}`}
                  loading="lazy"
                  decoding="async"
                />

                <span className="ac-detail-photo-number">
                  {String(i + 1).padStart(2, '0')}
                </span>

                <span className="ac-detail-photo-expand">
                  View photograph ↗
                </span>
              </motion.button>
            ))}

          </div>
        </section>
      )}

      {/* FINAL ENQUIRY */}

      <section className="ac-detail-bottom">
        <p className="ac-detail-eyebrow">AutoContentment</p>
        <h2>Interested in the {vehicle.model}?</h2>
        <p>Let's help you take the next step towards your next vehicle.</p>

        <div className="ac-detail-bottom-actions">
          <WhatsAppButton
            message={`Hello AutoContentment, I would like to enquire about the ${name}.`}
          />

          <Link to="/showroom" className="ac-detail-return">
            ← Explore more vehicles
          </Link>
        </div>
      </section>

      {/* FULL-SCREEN PHOTO VIEWER */}

      <AnimatePresence>
        {zoom && images[index] && (
          <Lightbox
            src={images[index]}
            alt={`${name}, photograph ${index + 1}`}
            onStep={step}
            onClose={() => setZoom(false)}
          />
        )}
      </AnimatePresence>

    </article>
  )
}
