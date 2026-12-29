import { whatsappLink } from '../lib/whatsapp'

export default function WhatsAppButton({ message, label = 'Enquire on WhatsApp' }: { message: string; label?: string }) {
  const href = whatsappLink(message)
  if (!href) return <p>WhatsApp enquiries will be available soon.</p>
  return <a className="button button-green" href={href} target="_blank" rel="noreferrer">{label}</a>
}
