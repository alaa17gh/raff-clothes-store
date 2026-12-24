export type PayMethod = 'card' | 'zaincash' | 'cod'
export type OrderStatus = 'pending_payment' | 'paid' | 'cod_pending' | 'cancelled'
export type OrderLine = { slug: string; name: string; size: string; qty: number; price: number }
export type Order = {
  no: string
  createdAt: number
  customer: { name: string; phone: string; city: string; address: string; note: string }
  lines: OrderLine[]
  subtotal: number; discount: number; shipping: number; total: number
  coupon: string | null
  method: PayMethod
  status: OrderStatus
  fulfil?: number // تحديد مرحلة التوصيل يدوياً من لوحة التحكم
  demo?: boolean
  payment?: { brand?: string; last4?: string; phone?: string; ref: string; at: number }
}

import { fetchOrder, isAdmin, sappend, sget, sput } from './remote'
const KEY = 'raff-orders-v1' as const
export const loadOrders = (): Order[] => {
  // المدير: كل الطلبات من الخادم. الزبون: طلبات هذا الجهاز فقط (نسخة محلية).
  try { return JSON.parse((isAdmin() ? sget(KEY) : localStorage.getItem(KEY)) || '[]') } catch { return [] }
}
/** استبدال القائمة كاملة (للمدير: حذف التجريبية) */
export const replaceOrders = (o: Order[]) => sput(KEY, JSON.stringify(o))
export const getOrder = (no: string) => loadOrders().find((o) => o.no.toUpperCase() === no.trim().toUpperCase())
export function putOrder(o: Order) {
  const all = loadOrders().filter((x) => x.no !== o.no)
  const next = JSON.stringify([o, ...all])
  if (!isAdmin()) { try { localStorage.setItem(KEY, next) } catch { /* ممتلئ */ } }
  sappend(KEY, o, next)
}
export const newOrderNo = () => 'RF-' + Math.random().toString(36).slice(2, 8).toUpperCase()

/** مراحل التتبّع (تجريبية): تتقدّم مع الوقت منذ تأكيد الطلب. */
export const STEPS = ['تم استلام الطلب', 'قيد التجهيز', 'خرج للتوصيل', 'تم التسليم']
export function trackStep(o: Order, now = Date.now()) {
  if (o.status === 'cancelled') return -1
  if (o.status === 'pending_payment') return -2
  if (o.fulfil !== undefined) return o.fulfil
  const mins = (now - (o.payment?.at ?? o.createdAt)) / 60000
  return mins < 1 ? 0 : mins < 3 ? 1 : mins < 6 ? 2 : 3
}

/** يحدّث طلباً من الخادم (مثلاً بعد أن غيّر المدير حالته) ويحفظه بنسخة هذا الجهاز. */
export async function syncOrder(no: string): Promise<Order | undefined> {
  const o = await fetchOrder<Order>(no.trim())
  if (!o) return getOrder(no)
  if (!isAdmin()) {
    const all = loadOrders().filter((x) => x.no !== o.no)
    try { localStorage.setItem(KEY, JSON.stringify([o, ...all])) } catch { /* ممتلئ */ }
  }
  return o
}
