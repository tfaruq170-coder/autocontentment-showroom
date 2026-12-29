const naira = new Intl.NumberFormat('en-NG', {
  style: 'currency',
  currency: 'NGN',
  maximumFractionDigits: 0,
})

/** A null price means "Price on Request". */
export function formatPrice(price: number | null): string {
  return price === null ? 'Price on Request' : naira.format(price)
}
