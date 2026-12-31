
import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import lounge from '../assets/office-lounge.jpg'
import building from '../assets/office-building.jpg'
import Story from '../components/Story'
import WhatsAppButton from '../components/WhatsAppButton'
import PageHeader from '../components/PageHeader'
import VehicleCard from '../components/VehicleCard'
import { imageUrls, useVehicles } from '../lib/vehicles'

export default function Showroom() {
  const { vehicles, loading, failed } = useVehicles()
  const [search, setSearch] = useState('')
  const [type, setType] = useState('')
  const [make, setMake] = useState('')
  const [max, setMax] = useState('')
  const [sort, setSort] = useState('new')

  const shown = vehicles.filter(
    (v) =>
      `${v.year} ${v.make} ${v.model}`
        .toLowerCase()
        .includes(search.trim().toLowerCase()) &&
      (!type || v.body_type === type) &&
      (!make || v.make === make) &&
      (!max || (v.price !== null && v.price <= Number(max))),
  )

  // Price on Request vehicles go last when sorting by price.
  if (sort !== 'new') {
    shown.sort((a, b) =>
      a.price === null
        ? 1
        : b.price === null
          ? -1
          : sort === 'low'
            ? a.price - b.price
            : b.price - a.price,
    )
  }

  const reset = () => {
    setSearch('')
    setType('')
    setMake('')
    setMax('')
  }

  return (
    <>
      <PageHeader
        photo={lounge}
        focus="center 35%"
        title="Our showroom"
        text="Cars and SUVs, each with a story of its own."
      />

      <Story
        photo={building}
        alt="The AutoContentment building with cars parked in front"
        title="A place to see the car for yourself"
      >
        <p>
          Our showroom brings the cars and the conversation together. Look
          around the forecourt, compare models side by side and take in the
          details that photos can miss.
        </p>

        <p>
          There is a shaded lounge under a canopy of greenery and warm lights,
          where you can sit down and talk through your options. You’ll know it
          by the green sign: Every Car Has A Story.
        </p>
      </Story>

      <section className="container page-body showroom">
        <h2 className="block-title">Browse our vehicles</h2>

        <div className="filters">
          <input
            type="search"
            aria-label="Search vehicles"
            placeholder="Search make or model"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            aria-label="Vehicle type"
            value={type}
            onChange={(e) => setType(e.target.value)}
          >
            <option value="">Cars and SUVs</option>
            <option value="car">Cars</option>
            <option value="suv">SUVs</option>
          </select>

          <select
            aria-label="Make"
            value={make}
            onChange={(e) => setMake(e.target.value)}
          >
            <option value="">All makes</option>
            {[...new Set(vehicles.map((v) => v.make))]
              .sort()
              .map((m) => (
                <option key={m}>{m}</option>
              ))}
          </select>

          <input
            type="number"
            min="0"
            aria-label="Maximum price in naira"
            placeholder="Maximum price (₦)"
            value={max}
            onChange={(e) => setMax(e.target.value)}
          />

          <select
            aria-label="Sort by"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="new">Newest first</option>
            <option value="low">Price: low to high</option>
            <option value="high">Price: high to low</option>
          </select>
        </div>

        {!loading && !failed && vehicles.length > 0 && (
          <p aria-live="polite">
            {shown.length} {shown.length === 1 ? 'vehicle' : 'vehicles'}
          </p>
        )}

        {loading ? (
          <div className="vehicle-grid" aria-label="Loading vehicles">
            {[0, 1, 2].map((i) => (
              <div key={i} className="vehicle-image shimmer" />
            ))}
          </div>
        ) : failed ? (
          <p>We couldn’t load the vehicles. Please refresh the page.</p>
        ) : shown.length ? (
          <div className="vehicle-grid">
            <AnimatePresence mode="popLayout">
              {shown.map((v, i) => (
                <motion.div
                  key={v.id}
                  layout
                  exit={{ opacity: 0, scale: 0.94 }}
                >
                  <VehicleCard
                    vehicle={v}
                    src={imageUrls(v)[0]}
                    delay={(i % 3) * 0.1}
                    priority={i < 3}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        ) : vehicles.length ? (
          <p>
            No vehicles match those filters.{' '}
            <button className="text-link" onClick={reset}>
              Clear filters
            </button>
          </p>
        ) : (
          <p>
            New arrivals are on the way. Contact us to ask what’s available.
          </p>
        )}
      </section>

      <section className="container visit">
        <h2 className="block-title">How a visit works</h2>

        <ol>
          <li>
            <h3>Choose</h3>
            <p>
              Browse the cars here, or tell us the make, model and budget you
              have in mind.
            </p>
          </li>

          <li>
            <h3>Arrange</h3>
            <p>
              Message us on WhatsApp to check the car is still available and
              agree a time.
            </p>
          </li>

          <li>
            <h3>See it</h3>
            <p>
              Walk around it, sit inside and ask about its condition and
              history.
            </p>
          </li>

          <li>
            <h3>Decide</h3>
            <p>
              Take the time you need. We’re happy to answer follow-up
              questions.
            </p>
          </li>
        </ol>

        <WhatsAppButton
          message="Hello AutoContentment, I would like to arrange a showroom visit."
          label="Arrange a visit"
        />
      </section>
    </>
  )
}
