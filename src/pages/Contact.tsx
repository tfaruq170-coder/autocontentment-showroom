import { motion } from 'framer-motion'
import photo from '../assets/office-forecourt.jpg'
import Location from '../components/Location'
import PageHeader from '../components/PageHeader'
import WhatsAppButton from '../components/WhatsAppButton'

const topics = [
  ['Ask about a car', 'I would like to ask about a vehicle.'],
  ['Find me a car', 'I am looking for a particular car. Can you help?'],
  ['Arrange a viewing', 'I would like to arrange a viewing.'],
]

export default function Contact() {
  return (
    <>
      <PageHeader photo={photo} focus="center 30%" title="Contact us" text="Tell us what you’re looking for and we’ll take it from there." />
      <section className="container page-body">
        <div className="info-grid">
          {topics.map(([title, message], i) => (
            <motion.div key={title} className="info-card" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.12, duration: 0.6 }}>
              <h2>{title}</h2>
              <WhatsAppButton message={`Hello AutoContentment, ${message}`} label="Message us" />
            </motion.div>
          ))}
        </div>
      </section>
      <Location />
    </>
  )
}
