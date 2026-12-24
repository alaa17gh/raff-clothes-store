import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

type T = { id: number; msg: string; to?: string }
let n = 0
export const toast = (msg: string) => window.dispatchEvent(new CustomEvent('raff-toast', { detail: msg }))

export function Toasts() {
  const [list, setList] = useState<T[]>([])
  useEffect(() => {
    const h = (e: Event) => {
      const id = ++n
      setList((l) => [...l.slice(-2), { id, msg: (e as CustomEvent<string>).detail }])
      setTimeout(() => setList((l) => l.filter((t) => t.id !== id)), 2800)
    }
    window.addEventListener('raff-toast', h)
    return () => window.removeEventListener('raff-toast', h)
  }, [])
  return (
    <div className="toasts" role="status" aria-live="polite">
      <AnimatePresence>
        {list.map((t) => (
          <motion.div key={t.id} className="toast" initial={{ opacity: 0, y: 20, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10 }} transition={{ duration: 0.25 }}>
            {t.msg}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
