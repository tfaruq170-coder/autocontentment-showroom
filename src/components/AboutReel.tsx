import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import building from '../assets/office-building.jpg'
import forecourt from '../assets/office-forecourt.jpg'
import lounge from '../assets/office-lounge.jpg'

const SECONDS = 5
const scenes = [
  { photo: building, caption: 'Welcome to AutoContentment', from: 1, to: 1.12, origin: '50% 20%' },
  { photo: forecourt, caption: 'Cars on the forecourt', from: 1.12, to: 1, origin: '40% 70%' },
  { photo: lounge, caption: 'Every car has a story', from: 1, to: 1.14, origin: '70% 40%' },
]

export default function AboutReel() {
  const still = useReducedMotion()
  const [index, setIndex] = useState(0)
  const [choice, setChoice] = useState<boolean | null>(null)
  const playing = choice ?? !still
  const scene = scenes[index]

  useEffect(() => {
    if (!playing) return
    const timer = setTimeout(() => setIndex((i) => (i + 1) % scenes.length), SECONDS * 1000)
    return () => clearTimeout(timer)
  }, [index, playing])

  return (
    <header className="reel">
      <AnimatePresence initial={false}>
        <motion.div key={index} className="reel-scene" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.4 }}>
          <div className="reel-backdrop" style={{ backgroundImage: `url(${scene.photo})` }} />
          <motion.img
            src={scene.photo}
            alt={scene.caption}
            style={{ transformOrigin: scene.origin }}
            initial={{ scale: scene.from }}
            animate={{ scale: scene.to }}
            transition={{ duration: SECONDS + 1.4, ease: 'linear' }}
          />
        </motion.div>
      </AnimatePresence>
      <div className="reel-panels">
        {scenes.map((s, i) => (
          <button key={s.caption} className="reel-panel" onClick={() => setIndex(i)} aria-label={s.caption} aria-current={i === index}>
            <img src={s.photo} alt="" style={{ objectPosition: s.origin, transformOrigin: s.origin }} />
          </button>
        ))}
      </div>
      <div className="reel-shade" />
      <div className="container reel-text">
        <h1>About AutoContentment</h1>
        <motion.p key={index} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.8 }}>
          {scene.caption}
        </motion.p>
        <div className="reel-controls">
          {scenes.map((s, i) => (
            <button key={s.caption} className="reel-bar" onClick={() => setIndex(i)} aria-label={`Show scene ${i + 1}`} aria-current={i === index}>
              <span>
                {i === index && <motion.i key={String(playing)} initial={{ scaleX: playing ? 0 : 1 }} animate={{ scaleX: 1 }} transition={{ duration: SECONDS, ease: 'linear' }} />}
              </span>
            </button>
          ))}
          <button className="reel-toggle" onClick={() => setChoice(!playing)}>{playing ? 'Pause' : 'Play'}</button>
        </div>
      </div>
    </header>
  )
}
