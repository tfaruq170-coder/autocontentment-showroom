import { useEffect } from 'react'
import { motion } from 'framer-motion'
import logo from '../assets/logo.png'

export default function Splash({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onDone, 3000)
    return () => clearTimeout(timer)
  }, [onDone])

  return (
    <motion.div className="splash" role="status" aria-label="Loading AutoContentment" exit={{ clipPath: 'polygon(0 0, 100% 0, 100% 0, 50% 0, 0 0)' }} initial={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 130%, 0 100%)' }} transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}>
      <motion.img src={logo} alt="" initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.9 }} />
      <div className="splash-track">
        <motion.div initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 2.9, ease: 'easeInOut' }} />
      </div>
    </motion.div>
  )
}
