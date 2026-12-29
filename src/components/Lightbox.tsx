import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'

type Props = { src: string; alt: string; onStep: (by: number) => void; onClose: () => void }

export default function Lightbox({ src, alt, onStep, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { ref.current?.showModal() }, [])

  return (
    <dialog
      ref={ref}
      className="lightbox"
      aria-label={alt}
      onClose={onClose}
      onKeyDown={(e) => { if (e.key === 'ArrowRight') onStep(1); if (e.key === 'ArrowLeft') onStep(-1) }}
    >
      <motion.img key={src} src={src} alt={alt} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} />
      <div>
        <button onClick={() => onStep(-1)}>Previous</button>
        <button onClick={onClose}>Close</button>
        <button onClick={() => onStep(1)}>Next</button>
      </div>
    </dialog>
  )
}
