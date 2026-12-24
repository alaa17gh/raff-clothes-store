import { useSyncExternalStore } from 'react'
import { onRemoteChange, sget, sput } from './remote'

export type Coupon = { label: string; pct?: number; freeShip?: boolean; active: boolean }
export type Settings = {
  ticker: string[]
  shippingFee: number
  freeFrom: number
  coupons: Record<string, Coupon>
  phone: string
  address: string
  hours: string
  announce: { on: boolean; text: string }
  livePopups: boolean
}
export const DEFAULTS: Settings = {
  ticker: [
    'شحن مجاني للطلبات فوق {free}',
    'وصل حديثاً: إكسسوارات وعطور',
    'الدفع عند الاستلام',
    'توصيل لكل المحافظات',
    'استبدال خلال 7 أيام',
    'RAFF — قطع قليلة، اختيار أحسن',
  ],
  shippingFee: 5000,
  freeFrom: 150000,
  coupons: {
    RAFF10: { label: 'خصم 10%', pct: 10, active: true },
    WELCOME: { label: 'خصم 15% للعميل الجديد', pct: 15, active: true },
    FREESHIP: { label: 'توصيل مجاني', freeShip: true, active: true },
  },
  phone: '0770 000 0000',
  address: 'بغداد، الكرادة',
  hours: 'يوميّاً 10 صباحاً – 10 مساءً',
  announce: { on: true, text: 'مجموعة جديدة: إكسسوارات وعطور — استعمل الكود RAFF10 لخصم 10%' },
  livePopups: true,
}
const KEY = 'raff-settings-v1' as const
let cache: Settings | null = null
let version = 0
let listeners: Array<() => void> = []
export function getSettings(): Settings {
  if (cache) return cache
  let saved: Partial<Settings> = {}
  try { saved = JSON.parse(sget(KEY) || '{}') } catch { /* تجاهل */ }
  cache = { ...DEFAULTS, ...saved, announce: { ...DEFAULTS.announce, ...(saved.announce || {}) } }
  return cache
}
export function saveSettings(s: Settings) {
  cache = s; sput(KEY, JSON.stringify(s)); version++; listeners.forEach((l) => l())
}
export function resetSettings() { cache = null; sput(KEY, '{}'); version++; listeners.forEach((l) => l()) }
export function useSettings() {
  useSyncExternalStore((l) => { listeners.push(l); return () => { listeners = listeners.filter((x) => x !== l) } }, () => version)
  return getSettings()
}
onRemoteChange(() => { cache = null; version++; listeners.forEach((l) => l()) })
