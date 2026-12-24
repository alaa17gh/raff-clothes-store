import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { bySlug } from '@raff/core/products'
import { activeCoupons } from '@raff/core/pricing'

export type CartLine = { slug: string; size: string; qty: number }
type Ctx = {
  lines: CartLine[]
  count: number
  subtotal: number
  coupon: string | null
  applyCoupon: (code: string) => boolean
  removeCoupon: () => void
  add: (slug: string, size: string) => void
  setQty: (slug: string, size: string, qty: number) => void
  remove: (slug: string, size: string) => void
  clear: () => void
}
const CartCtx = createContext<Ctx>(null!)
const KEY = 'raff-cart-v1'
const CKEY = 'raff-coupon-v1'

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>(() => {
    try { return JSON.parse(localStorage.getItem(KEY) || '[]') } catch { return [] }
  })
  useEffect(() => localStorage.setItem(KEY, JSON.stringify(lines)), [lines])
  const [coupon, setCoupon] = useState<string | null>(() => localStorage.getItem(CKEY))
  useEffect(() => { coupon ? localStorage.setItem(CKEY, coupon) : localStorage.removeItem(CKEY) }, [coupon])

  const value = useMemo<Ctx>(() => ({
    lines,
    count: lines.reduce((n, l) => n + l.qty, 0),
    subtotal: lines.reduce((s, l) => s + (bySlug(l.slug)?.price ?? 0) * l.qty, 0),
    add: (slug, size) => setLines((ls) => {
      const i = ls.findIndex((l) => l.slug === slug && l.size === size)
      if (i < 0) return [...ls, { slug, size, qty: 1 }]
      return ls.map((l, k) => (k === i ? { ...l, qty: Math.min(9, l.qty + 1) } : l))
    }),
    setQty: (slug, size, qty) => setLines((ls) =>
      ls.map((l) => (l.slug === slug && l.size === size ? { ...l, qty: Math.max(1, Math.min(9, qty)) } : l))),
    remove: (slug, size) => setLines((ls) => ls.filter((l) => !(l.slug === slug && l.size === size))),
    coupon,
    applyCoupon: (code) => {
      const c = code.trim().toUpperCase()
      if (!activeCoupons()[c]) return false
      setCoupon(c); return true
    },
    removeCoupon: () => setCoupon(null),
    clear: () => { setLines([]); setCoupon(null) },
  }), [lines, coupon])
  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>
}
export const useCart = () => useContext(CartCtx)
