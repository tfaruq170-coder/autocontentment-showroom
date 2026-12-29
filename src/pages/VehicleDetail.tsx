import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Link, useParams } from 'react-router'
import Lightbox from '../components/Lightbox'
import WhatsAppButton from '../components/WhatsAppButton'
import { formatPrice } from '../lib/format'
import { imageUrls, useVehicles } from '../lib/vehicles'

const conditions = { brand_new: 'Brand new', foreign_used: 'Foreign used', nigerian_used: 'Nigerian used' }

export default function VehicleDetail() {
  const { id } = useParams()
  const { vehicles, loading } = useVehicles(id)
  const [index, setIndex] = useState(0)
  const vehicle = vehicles[0]
  const [zoom, setZoom] = useState(false)

  if (loading) return <div className="container page-body"><div className="gallery shimmer" /></div>
  if (!vehicle) {
    return (
      <div className="container page-body">
        <h1>This vehicle isn’t available</h1>
        <p><Link to="/showroom" className="text-link">Browse the showroom</Link></p>
      </div>
    )
  }

  const images = imageUrls(vehicle)
  const name = `${vehicle.year} ${vehicle.make} ${vehicle.model}`
  const step = (by: number) => setIndex((i) => (i + by + images.length) % images.length)
  const specs = [
    ['Condition', conditions[vehicle.condition]],
    ['Body type', vehicle.body_type === 'suv' ? 'SUV' : 'Car'],
    ['Mileage', vehicle.mileage === null ? null : `${vehicle.mileage.toLocaleString()} km`],
    ['Transmission', vehicle.transmission],
    ['Fuel', vehicle.fuel],
    ['Colour', vehicle.colour],
  ]

  return (
    <article className="container page-body detail">
      <div>
        <div className="gallery">
          <AnimatePresence initial={false}>
            {images[index] && (
              <motion.img
                key={images[index]}
                src={images[index]}
                alt={`${name}, photo ${index + 1} of ${images.length}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                drag={images.length > 1 ? 'x' : false}
                dragConstraints={{ left: 0, right: 0 }}
                onDragEnd={(_, info) => { if (Math.abs(info.offset.x) > 60) step(info.offset.x < 0 ? 1 : -1) }}
              />
            )}
          </AnimatePresence>
          {images[index] && <button className="zoom" onClick={() => setZoom(true)}>View full screen</button>}
          {vehicle.status === 'sold' && <span className="vehicle-tag">SOLD</span>}
        </div>
        {images.length > 1 && (
          <div className="thumbs">
            {images.map((src, i) => (
              <button key={src} onClick={() => setIndex(i)} aria-label={`Show photo ${i + 1}`} aria-current={i === index}>
                <img src={src} alt="" loading="lazy" />
              </button>
            ))}
          </div>
        )}
      </div>

      <motion.div initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15, duration: 0.6 }}>
        <h1>{name}</h1>
        <p className="price">{formatPrice(vehicle.price)}</p>
        <dl className="specs">
          {specs.filter(([, value]) => value).map(([label, value]) => (
            <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
          ))}
        </dl>
        {vehicle.description && <><h2>Its story</h2><p className="story">{vehicle.description}</p></>}
        <WhatsAppButton
          message={`Hello AutoContentment, ${vehicle.status === 'sold' ? 'I saw that this is sold and would like something similar to' : 'I am interested in'} the ${name}: ${window.location.href}`}
          label={vehicle.status === 'sold' ? 'Ask about a similar car' : undefined}
        />
      </motion.div>
      {zoom && <Lightbox src={images[index]} alt={`${name}, photo ${index + 1}`} onStep={step} onClose={() => setZoom(false)} />}
    </article>
  )
}
