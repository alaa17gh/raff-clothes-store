import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Link, useLocation } from 'react-router-dom'
import { products } from '../data/products'
import { useSettings } from '../settings'

/** شريط إعلان أعلى الموقع (يُدار من لوحة التحكم) */
export function AnnounceBar() {
  const { announce } = useSettings()
  const [closed, setClosed] = useState(() => sessionStorage.getItem('raff-ann') === announce.text)
  if (!announce.on || !announce.text.trim() || closed) return null
  return (
    <div className="announce">
      <span>{announce.text}</span>
      <button aria-label="إغلاق" onClick={() => { sessionStorage.setItem('raff-ann', announce.text); setClosed(true) }}>✕</button>
    </div>
  )
}

export function BackToTop() {
  const [show, setShow] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => {
    const f = () => setShow(window.scrollY > 700)
    f(); window.addEventListener('scroll', f, { passive: true })
    return () => window.removeEventListener('scroll', f)
  }, [])
  if (!show || pathname.startsWith('/admin')) return null
  return (
    <button className="to-top" aria-label="للأعلى" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 14l6-6 6 6" /></svg>
    </button>
  )
}

const NAMES = ['سارة', 'علي', 'نور', 'حسين', 'زهراء', 'محمد', 'مريم', 'أحمد', 'رنا', 'كرار']
const CITIES = ['بغداد', 'البصرة', 'أربيل', 'النجف', 'كربلاء', 'الموصل', 'السليمانية', 'كركوك']
/** إشعارات شراء حيّة (توضيحية) — تُفعَّل/تُطفأ من لوحة التحكم */
export function LivePopup() {
  const { livePopups } = useSettings()
  const { pathname } = useLocation()
  const [msg, setMsg] = useState<{ t: string; slug: string } | null>(null)
  useEffect(() => {
    if (!livePopups || pathname.startsWith('/admin') || pathname === '/checkout') return
    let t1: number, t2: number
    const show = () => {
      const p = products[Math.floor(Math.random() * products.length)]
      if (p) setMsg({ t: `${NAMES[Math.floor(Math.random() * NAMES.length)]} من ${CITIES[Math.floor(Math.random() * CITIES.length)]} طلب/ت «${p.name}» قبل ${2 + Math.floor(Math.random() * 40)} دقيقة`, slug: p.slug })
      t2 = window.setTimeout(() => setMsg(null), 5200)
      t1 = window.setTimeout(show, 24000 + Math.random() * 14000)
    }
    t1 = window.setTimeout(show, 9000)
    return () => { clearTimeout(t1); clearTimeout(t2) }
  }, [livePopups, pathname])
  return (
    <AnimatePresence>
      {msg && (
        <motion.div className="live-pop" initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
          <i aria-hidden />
          <Link to={`/product/${msg.slug}`}>{msg.t}</Link>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
