import { useSyncExternalStore } from 'react'
const KEY = 'raff-wishlist-v1'
let listeners: Array<() => void> = []
let cache: string[] | null = null
const read = (): string[] => { if (!cache) { try { cache = JSON.parse(localStorage.getItem(KEY) || '[]') } catch { cache = [] } } return cache! }
const write = (l: string[]) => { cache = l; localStorage.setItem(KEY, JSON.stringify(l)); listeners.forEach((f) => f()) }
export const toggleWish = (slug: string) => { const l = read(); write(l.includes(slug) ? l.filter((s) => s !== slug) : [...l, slug]) }
export function useWishlist() {
  return useSyncExternalStore((l) => { listeners.push(l); return () => { listeners = listeners.filter((x) => x !== l) } }, read)
}

// شاهدت مؤخراً
const RKEY = 'raff-recent-v1'
export const pushRecent = (slug: string) => {
  try {
    const l: string[] = JSON.parse(localStorage.getItem(RKEY) || '[]')
    localStorage.setItem(RKEY, JSON.stringify([slug, ...l.filter((s) => s !== slug)].slice(0, 8)))
  } catch { /* تجاهل */ }
}
export const getRecent = (): string[] => { try { return JSON.parse(localStorage.getItem(RKEY) || '[]') } catch { return [] } }
