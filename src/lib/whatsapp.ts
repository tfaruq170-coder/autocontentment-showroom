const number = String(import.meta.env.VITE_WHATSAPP_NUMBER || '2347038620822').replace(/\D/g, '')

/** Uses the business number unless VITE_WHATSAPP_NUMBER overrides it. */
export function whatsappLink(message: string): string | null {
  return number ? `https://wa.me/${number}?text=${encodeURIComponent(message)}` : null
}
