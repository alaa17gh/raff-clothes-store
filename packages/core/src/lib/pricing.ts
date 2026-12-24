import { freeFrom, shippingFee } from './format'
import { getSettings, type Coupon } from '../settings'

/** الكوبونات الفعّالة فقط (تُدار من لوحة التحكم) */
export const activeCoupons = (): Record<string, Coupon> =>
  Object.fromEntries(Object.entries(getSettings().coupons).filter(([, c]) => c.active))

export function totals(subtotal: number, code?: string | null) {
  const c = code ? activeCoupons()[code] : undefined
  const discount = c?.pct ? Math.round((subtotal * c.pct) / 100 / 500) * 500 : 0
  const after = subtotal - discount
  const shipping = subtotal === 0 || after >= freeFrom() || c?.freeShip ? 0 : shippingFee()
  return { subtotal, discount, shipping, total: after + shipping, coupon: c ? code! : null }
}
