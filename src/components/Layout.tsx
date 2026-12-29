
import { useCallback, useState } from 'react'
import FloatingWhatsApp from './FloatingWhatsApp'
import { business } from '../lib/business'
import Splash from './Splash'
import logo from '../assets/logo.png'
import mark from '../assets/logo-mark.png'
import { Link, NavLink, useLocation, useOutlet } from 'react-router'
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion'

const links = [
  { to: '/', label: 'Home' },
  { to: '/showroom', label: 'Showroom' },
  { to: '/about', label: 'About Us' },
  { to: '/contact', label: 'Contact' },
]

export default function Layout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()
  // useOutlet keeps the old page on screen while it animates out.
  const page = useOutlet()
  // Shown once per visit: Layout stays mounted while moving between pages.
  const [loading, setLoading] = useState(true)
  const finishLoading = useCallback(() => setLoading(false), [])
  const [scrolled, setScrolled] = useState(false)
  const { scrollY, scrollYProgress } = useScroll()
  useMotionValueEvent(scrollY, 'change', (y) => setScrolled(y > 40))

  return (
    <div className="site-shell">
      <AnimatePresence>{loading && <Splash onDone={finishLoading} />}</AnimatePresence>
      <div className="topbar">
        <div className="container topbar-inner">
          <span>Premium automobiles. Exceptional experiences.</span>
          <span>Every Car Has A Story.</span>
        </div>
      </div>

      <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
        <motion.div className="scroll-progress" style={{ scaleX: scrollYProgress }} />
        <nav className="container nav-inner">
          <Link to="/" className="brand" onClick={() => setMenuOpen(false)}>
            <span className="brand-mark"><img src={mark} alt="" /></span>
            <span className="brand-name">
              AUTOCONTENTMENT
              <small>EVERY CAR HAS A STORY</small>
            </span>
          </Link>

          <button
            className="menu-toggle"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation"
            aria-expanded={menuOpen}
          >
            <motion.span key={String(menuOpen)} initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }}>
              {menuOpen ? '✕' : '☰'}
            </motion.span>
          </button>

          <div className="nav-links">
            {links.map(({ to, label }) => (
              <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                {({ isActive }) => (
                  <>
                    {label}
                    {isActive && <motion.span layoutId="nav-underline" className="nav-underline" />}
                  </>
                )}
              </NavLink>
            ))}
            <Link to="/showroom" className="nav-cta">
              Explore Cars <span>↗</span>
            </Link>
          </div>
        </nav>

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              className="mobile-menu"
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
            >
              {links.map(({ to, label }, i) => (
                <motion.div key={to} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 * i }}>
                  <NavLink to={to} end={to === '/'} className="nav-link" onClick={() => setMenuOpen(false)}>
                    {label}
                  </NavLink>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main style={{ minHeight: '80vh' }}>
        {!loading && (
        <AnimatePresence mode="wait" onExitComplete={() => window.scrollTo({ top: 0, behavior: 'instant' })}>
          <motion.div
            className="page"
            key={location.pathname}
            initial="enter"
            animate="show"
            exit="leave"
            variants={{ enter: { opacity: 0 }, show: { opacity: 1 }, leave: { opacity: 0 } }}
            transition={{ duration: 0.4 }}
          >
            <motion.div
              className="curtain"
              aria-hidden="true"
              variants={{ enter: { y: '0%' }, show: { y: '-125%' }, leave: { y: ['125%', '0%'] } }}
              transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
            />
            {page}
          </motion.div>
        </AnimatePresence>
        )}
      </main>

      <FloatingWhatsApp />
      <footer className="site-footer">
        <p className="footer-word" aria-hidden="true">Contentment</p>
        <div className="container footer-main">
          <div className="footer-brand">
            <Link to="/" className="footer-logo">
              <img src={logo} alt="AutoContentment. Every car has a story, let’s tell yours." />
            </Link>
            <p>
              Your journey deserves the right automobile.
              Discover quality vehicles and a better way to buy.
            </p>
          </div>

          <div className="footer-column">
            <h4>Explore</h4>
            <Link to="/">Home</Link>
            <Link to="/showroom">Showroom</Link>
            <Link to="/about">About Us</Link>
            <Link to="/contact">Contact</Link>
          </div>

          <div className="footer-column">
            <h4>Get in touch</h4>
            <p>{business.address}</p>
            <a href={business.phoneHref}>{business.phone}</a>
            <a href={business.directions} target="_blank" rel="noreferrer">Get directions</a>
            <Link to="/contact">Talk to our team ↗</Link>
          </div>
        </div>

        <div className="container footer-bottom">
          <span>© {new Date().getFullYear()} AutoContentment. All rights reserved.</span>
          <span>Every Car Has A Story. Let's Tell Yours!</span>
        </div>
      </footer>
    </div>
  )
}
