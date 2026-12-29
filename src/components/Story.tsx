import type { ReactNode } from 'react'
import { motion } from 'framer-motion'

type Props = { photo: string; alt: string; title: string; children: ReactNode; flip?: boolean }

/** A photo beside a few paragraphs. The photo uncovers itself as it scrolls into view. */
export default function Story({ photo, alt, title, children, flip }: Props) {
  return (
    <section className={`container story-block ${flip ? 'flip' : ''}`}>
      <motion.div className="story-photo" initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.9 }}>
        <img src={photo} alt={alt} loading="lazy" />
      </motion.div>
      <div>
        <h2 className="block-title">{title}</h2>
        {children}
      </div>
    </section>
  )
}
