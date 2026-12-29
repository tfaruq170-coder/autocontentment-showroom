
import { motion, useReducedMotion, useScroll, useTransform, type Variants } from 'framer-motion'
import ScrollWords from '../components/ScrollWords'
import FeaturedVehicles from '../components/FeaturedVehicles'
import { Link } from 'react-router'


const fadeUp: Variants = {
  hidden: { opacity: 0, y: 45 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.8,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
}

const stagger: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.16 },
  },
}

const benefits = [
  {
    number: '01',
    title: 'Quality Selection',
    description: 'Carefully selected automobiles that meet our standards for quality and excellence.',
  },
  {
    number: '02',
    title: 'A Better Experience',
    description: 'A straightforward and welcoming experience from your first enquiry to your purchase.',
  },
  {
    number: '03',
    title: 'Your Choice Matters',
    description: 'We help you discover a vehicle that matches your lifestyle, taste and expectations.',
  },
]

function Reveal({ children, delay = 0, className = '' }: {
  children: React.ReactNode
  delay?: number
  className?: string
}) {
  return (
    <motion.div
      className={className}
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.18 }}
      transition={{ delay }}
    >
      {children}
    </motion.div>
  )
}

export default function Home() {
  const still = useReducedMotion()
  const { scrollY } = useScroll()
  const imageY = useTransform(scrollY, [0, 700], [0, still ? 0 : 110])
  const textOpacity = useTransform(scrollY, [0, 500], [1, still ? 1 : 0.25])

  return (
    <>
      <section className="hero">
        <motion.div className="hero-parallax" style={{ y: imageY }}>
          <div className="hero-image" />
        </motion.div>
        <div className="hero-overlay" />

        <motion.div className="container hero-content" style={{ opacity: textOpacity }}>
          <motion.div
            initial="hidden"
            animate="visible"
            variants={stagger}
          >
            <motion.span variants={fadeUp} className="eyebrow hero-eyebrow">
              <span className="eyebrow-line" />
              THE ART OF DRIVING
            </motion.span>

            <motion.h1 variants={fadeUp}>
              More Than Cars.
              <br />
              <span>It's Your Story.</span>
            </motion.h1>

            <motion.p variants={fadeUp}>
              Discover automobiles that reflect your personality,
              elevate your journey and make every drive memorable.
            </motion.p>

            <motion.div variants={fadeUp} className="hero-actions">
              <Link to="/showroom" className="button button-green">
                Visit Our Showroom <span>↗</span>
              </Link>
              <Link to="/about" className="button button-outline">
                Discover Our Story
              </Link>
            </motion.div>
          </motion.div>
        </motion.div>

        <div className="hero-bottom container">
          <span>01 — DISCOVER</span>
          <span>EXCEPTIONAL AUTOMOBILES</span>
          <span>SCROLL TO EXPLORE ↓</span>
        </div>
      </section>

      <section className="intro-section section-padding">
        <div className="container">
          <ScrollWords text="Every car has a story. Where it has been matters, and where it takes you next matters more. Let’s tell yours." />
          <Link to="/about" className="text-link">Get to know us</Link>
        </div>
      </section>

      <section className="inventory-section section-padding">
        <div className="container">
          <Reveal>
            <div className="section-top">
              <div>
                <span className="eyebrow">
                  <span className="eyebrow-line" /> OUR COLLECTION
                </span>
                <h2 className="section-heading">
                  Find Your <span>Perfect Drive.</span>
                </h2>
              </div>
              <Link to="/showroom" className="text-link">
                View All Vehicles <span>↗</span>
              </Link>
            </div>
          </Reveal>

          <FeaturedVehicles />

          <Reveal>
            <div className="inventory-bottom">
              <Link to="/showroom" className="button button-dark">
                Explore All Vehicles <span>↗</span>
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="statement-section">
        <motion.div
          className="statement-image"
          initial={{ scale: 1.15 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.5, ease: 'easeOut' }}
        />
        <div className="statement-overlay" />

        <div className="container statement-content">
          <Reveal>
            <span className="eyebrow hero-eyebrow">
              BU​ILT AROUND YOUR JOURNEY
            </span>
            <h2>
              The Right Car.
              <br />
              <span>The Right Feeling.</span>
            </h2>
            <p>
              Because the journey should feel just as special
              as the destination.
            </p>
            <Link to="/showroom" className="button button-green">
              Find Your Next Car <span>↗</span>
            </Link>
          </Reveal>
        </div>
      </section>

      <section className="benefits-section section-padding">
        <div className="container">
          <Reveal>
            <div className="benefits-heading">
              <span className="eyebrow">
                <span className="eyebrow-line" /> THE AUTOCONTENTMENT EXPERIENCE
              </span>
              <h2 className="section-heading">
                More Reasons To
                <span> Drive With Us.</span>
              </h2>
            </div>
          </Reveal>

          <motion.div
            className="benefits-grid"
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
          >
            {benefits.map((benefit) => (
              <motion.div
                className="benefit-card"
                key={benefit.number}
                variants={fadeUp}
                whileHover={{ y: -7 }}
                transition={{ duration: 0.3 }}
              >
                <span className="benefit-number">{benefit.number}</span>
                <div className="benefit-divider" />
                <h3>{benefit.title}</h3>
                <p>{benefit.description}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <section className="final-cta">
        <div className="container final-cta-inner">
          <Reveal>
            <div>
              <span className="eyebrow hero-eyebrow">
                YOUR NEXT CHAPTER STARTS HERE
              </span>
              <h2>
                Ready To Find Your <span>Story?</span>
              </h2>
              <p>Explore our collection and discover a car worth remembering.</p>
            </div>
          </Reveal>

          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}>
            <Link to="/showroom" className="button button-green">
              Visit the Showroom <span>↗</span>
            </Link>
          </motion.div>
        </div>
      </section>
    </>
  )
}
