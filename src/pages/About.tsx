import { motion } from 'framer-motion'
import { Link } from 'react-router'
import forecourt from '../assets/office-forecourt.jpg'
import lounge from '../assets/office-lounge.jpg'
import Story from '../components/Story'
import AboutReel from '../components/AboutReel'

// Draft wording: replace with the company's approved statements.
const purpose = [
  ['Our mission', 'To help every customer find the right car with honest information, carefully presented vehicles and service that makes them feel at ease.'],
  ['Our vision', 'To be a car dealership people trust and recommend, where every car’s story is told openly and every buyer drives away content.'],
]

const values = [
  ['Every car has a story', 'A car carries where it has been and where it will take you next. We want you to know it before you choose.'],
  ['Clear information', 'Photos, condition and key details in one place, so you can compare at your own pace.'],
  ['A simple conversation', 'Found something you like? Message us on WhatsApp and ask anything about it.'],
]

export default function About() {
  return (
    <>
      <AboutReel />
      <Story photo={forecourt} alt="SUVs on the AutoContentment forecourt" title="Who we are">
        <p>AutoContentment is a car dealership built around one belief: every car has a story, and you deserve to hear it before you make it part of yours.</p>
        <p>A car gets you to work, carries your family and marks the milestones along the way. Choosing one is a big decision, so we want it to feel clear and unhurried.</p>
      </Story>
      <Story photo={lounge} alt="The AutoContentment lounge with its green neon slogan" title="What we care about" flip>
        <p>Contentment is in our name. To us it means driving away knowing what you bought and why it suits you.</p>
        <p>That starts with clear photos and key details online, and continues with straightforward answers when you message or visit.</p>
      </Story>
      <section className="container page-body">
        <div className="purpose">
          {purpose.map(([title, text], i) => (
            <motion.div key={title} initial={{ opacity: 0, x: i ? 30 : -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }}>
              <h2>{title}</h2>
              <p>{text}</p>
            </motion.div>
          ))}
        </div>
        <div className="info-grid">
          {values.map(([title, text], i) => (
            <motion.div key={title} className="info-card" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.12, duration: 0.6 }}>
              <h2>{title}</h2>
              <p>{text}</p>
            </motion.div>
          ))}
        </div>
        <Link to="/showroom" className="button button-dark">Visit the showroom</Link>
      </section>
    </>
  )
}
