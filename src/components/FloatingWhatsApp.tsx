import { motion } from 'framer-motion'
import { FaWhatsapp } from 'react-icons/fa6'
import { useLocation } from 'react-router'
import { whatsappLink } from '../lib/whatsapp'

export default function FloatingWhatsApp() {
  // Vehicle pages have their own enquiry button, so this one is hidden there on phones.
  const onVehicle = useLocation().pathname.startsWith('/vehicles/')
  const href = whatsappLink('Hello AutoContentment, I would like to make an enquiry.')
  if (!href) return null

  return (
    <motion.a
      className={`whatsapp-float ${onVehicle ? 'on-vehicle' : ''}`}
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat with us on WhatsApp"
      initial={{ opacity: 0, scale: 0.6 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 3.6, type: 'spring' }}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.95 }}
    >
      <FaWhatsapp aria-hidden="true" />
    </motion.a>
  )
}
