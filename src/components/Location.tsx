import { business } from '../lib/business'

export default function Location() {
  return (
    <section className="container location">
      <div>
        <h2 className="block-title">Visit or call us</h2>
        <address>{business.address}</address>
        <p><a href={business.phoneHref}>{business.phone}</a></p>
        <div className="location-actions">
          <a className="button button-green" href={business.phoneHref}>Call us</a>
          <a className="button button-dark" href={business.directions} target="_blank" rel="noreferrer">Get directions</a>
        </div>
      </div>
      <iframe title="Map showing AutoContentment in Ikeja, Lagos" src={business.mapEmbed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
    </section>
  )
}
