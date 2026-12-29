import type { CSSProperties } from 'react'
import { motion } from 'framer-motion'

export default function PageHeader({ title, text, photo, focus }: { title: string; text: string; photo?: string; focus?: string }) {
  return (
    <header
      className={`page-header ${photo ? 'has-photo' : ''}`}
      style={photo ? ({ '--photo': `url(${photo})`, '--focus': focus } as CSSProperties) : undefined}
    >
      <motion.div className="container" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
        <h1>{title}</h1>
        <p>{text}</p>
      </motion.div>
    </header>
  )
}
