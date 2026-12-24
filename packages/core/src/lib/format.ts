import { getSettings } from '../settings'
export const iqd = (n: number) => `${n.toLocaleString('en-US')} د.ع`
export const freeFrom = () => getSettings().freeFrom
export const shippingFee = () => getSettings().shippingFee
export const shippingFor = (subtotal: number) =>
  subtotal === 0 || subtotal >= freeFrom() ? 0 : shippingFee()
