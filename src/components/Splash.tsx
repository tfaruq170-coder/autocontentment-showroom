
import { useEffect } from 'react'
import { motion } from 'framer-motion'
import logo from '../assets/logo.png'

export default function Splash({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onDone, 800)
    return () => clearTimeout(timer)
  }, [onDone])

  return (
    <motion.div
      className="splash"
      role="status"
      aria-label="Loading AutoContentment"
      exit={{
        opacity: 0,
        transition: { duration: 0.3 },
      }}
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
    >
      <motion.img
        src={logo}
        alt=""
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
      />

      <div className="splash-track">
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.7, ease: 'easeInOut' }}
        />
      </div>
    </motion.div>
  )
}
