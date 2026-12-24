import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { allProducts, adjustStock, stockOf, useCatalog } from '../data/products'
import { loadOrders, putOrder, newOrderNo, type Order } from '../orders'
import { iqd } from '../lib/format'
import { totals } from '../lib/pricing'

export const countedOrders = (os: Order[]) => os.filter((o) => o.status !== 'cancelled' && o.status !== 'pending_payment')

const CITIES = ['بغداد', 'البصرة', 'أربيل', 'النجف', 'كربلاء', 'الموصل', 'السليمانية']
const NAMES = ['سارة جاسم', 'علي حسين', 'نور محمد', 'زهراء كريم', 'مصطفى علي', 'مريم أحمد', 'حيدر صالح', 'رنا عباس']

function seedDemo() {
  const ps = allProducts().filter((p) => !p.hidden)
  const now = Date.now()
  for (let i = 0; i < 28; i++) {
    const n = 1 + Math.floor(Math.random() * 3)
    const lines = Array.from({ length: n }, () => {
      const p = ps[Math.floor(Math.random() * ps.length)]
      return { slug: p.slug, name: p.name, size: p.sizes[0], qty: 1 + Math.floor(Math.random() * 2), price: p.price }
    })
    const sub = lines.reduce((s, l) => s + l.price * l.qty, 0)
    const t = totals(sub, Math.random() < 0.25 ? 'RAFF10' : null)
    const at = now - Math.floor(Math.random() * 13 * 86400000) - Math.floor(Math.random() * 3600000)
    const method = (['card', 'zaincash', 'cod'] as const)[Math.floor(Math.random() * 3)]
    putOrder({
      no: newOrderNo(), createdAt: at, demo: true,
      customer: { name: NAMES[i % NAMES.length], phone: '0770' + String(1000000 + Math.floor(Math.random() * 8999999)), city: CITIES[Math.floor(Math.random() * CITIES.length)], address: 'حي الجامعة، قرب الساحة', note: '' },
      lines, subtotal: t.subtotal, discount: t.discount, shipping: t.shipping, total: t.total, coupon: t.coupon,
      method, status: method === 'cod' ? 'cod_pending' : 'paid',
      payment: { ref: method === 'cod' ? 'COD' : 'DEMO', at },
    })
  }
}

export default function Dashboard() {
  useCatalog()
  const [tick, setTick] = useState(0)
  const orders = useMemo(() => loadOrders(), [tick])
  const ok = countedOrders(orders)
  const revenue = ok.reduce((s, o) => s + o.total, 0)
  const msgs: { read?: boolean }[] = (() => { try { return JSON.parse(localStorage.getItem('raff-messages') || '[]') } catch { return [] } })()
  const unread = msgs.filter((m) => !m.read).length
  const prods = allProducts()
  const low = prods.filter((p) => !p.hidden && stockOf(p) <= 5)

  // آخر 7 أيام
  const days = Array.from({ length: 7 }, (_, k) => {
    const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (6 - k))
    const from = d.getTime(), to = from + 86400000
    const list = ok.filter((o) => o.createdAt >= from && o.createdAt < to)
    return { label: d.toLocaleDateString('ar-IQ', { weekday: 'short' }), total: list.reduce((s, o) => s + o.total, 0), n: list.length }
  })
  const max = Math.max(1, ...days.map((d) => d.total))

  // الأكثر مبيعاً
  const sold: Record<string, number> = {}
  ok.forEach((o) => o.lines.forEach((l) => { sold[l.slug] = (sold[l.slug] || 0) + l.qty }))
  const top = Object.entries(sold).sort((a, b) => b[1] - a[1]).slice(0, 5)
  const topMax = top[0]?.[1] || 1

  return (
    <>
      <div className="ad-head">
        <h1>لوحة التحكم</h1>
        <div className="ad-actions">
          <button className="btn btn-ghost" onClick={() => { seedDemo(); setTick(tick + 1) }}>＋ توليد طلبات تجريبية</button>
          {orders.some((o) => o.demo) && (
            <button className="btn btn-ghost" onClick={() => { if (!confirm('حذف الطلبات التجريبية فقط؟')) return; localStorage.setItem('raff-orders-v1', JSON.stringify(orders.filter((o) => !o.demo))); setTick(tick + 1) }}>حذف التجريبية</button>
          )}
        </div>
      </div>

      <div className="kpis">
        <div className="kpi"><span>الإيرادات</span><b>{iqd(revenue)}</b></div>
        <div className="kpi"><span>الطلبات</span><b>{ok.length}</b></div>
        <div className="kpi"><span>متوسط الطلب</span><b>{ok.length ? iqd(Math.round(revenue / ok.length / 500) * 500) : '—'}</b></div>
        <div className="kpi"><span>المنتجات الظاهرة</span><b>{prods.filter((p) => !p.hidden).length}<small> / {prods.length}</small></b></div>
        <div className={`kpi ${low.length ? 'warn' : ''}`}><span>مخزون منخفض</span><b>{low.length}</b></div>
        <div className={`kpi ${unread ? 'warn' : ''}`}><span>رسائل جديدة</span><b>{unread}</b></div>
      </div>

      <div className="ad-grid2">
        <section className="ad-card">
          <h3>مبيعات آخر 7 أيام</h3>
          <div className="bars">
            {days.map((d, i) => (
              <div key={i} className="bar-col" title={`${d.n} طلب — ${iqd(d.total)}`}>
                <em>{d.total ? Math.round(d.total / 1000) + 'k' : ''}</em>
                <div className="bar"><i style={{ height: `${(d.total / max) * 100}%` }} /></div>
                <span>{d.label}</span>
              </div>
            ))}
          </div>
        </section>
        <section className="ad-card">
          <h3>الأكثر مبيعاً</h3>
          {!top.length && <p className="muted">لا توجد مبيعات بعد. اضغط «توليد طلبات تجريبية».</p>}
          {top.map(([slug, n]) => {
            const p = prods.find((x) => x.slug === slug)
            return (
              <div key={slug} className="hbar">
                <span>{p?.name ?? slug}</span>
                <div><i style={{ width: `${(n / topMax) * 100}%` }} /></div>
                <b>{n}</b>
              </div>
            )
          })}
        </section>
      </div>

      <div className="ad-grid2">
        <section className="ad-card">
          <h3>آخر الطلبات <Link to="/admin/orders">الكل ←</Link></h3>
          {!orders.length && <p className="muted">ما في طلبات.</p>}
          <table className="ad-table">
            <tbody>
              {orders.slice(0, 6).map((o) => (
                <tr key={o.no}><td><Link to={`/admin/orders?no=${o.no}`}>{o.no}</Link></td><td>{o.customer.name}</td><td>{iqd(o.total)}</td></tr>
              ))}
            </tbody>
          </table>
        </section>
        <section className="ad-card">
          <h3>تنبيهات المخزون <Link to="/admin/products">المنتجات ←</Link></h3>
          {!low.length && <p className="muted">المخزون بخير ✓</p>}
          {low.map((p) => (
            <div key={p.slug} className="low-row">
              <img src={p.img} alt="" /><span>{p.name}</span><b className={stockOf(p) <= 0 ? 'out' : ''}>{stockOf(p) <= 0 ? 'نفد' : stockOf(p)}</b>
              <button className="amini" onClick={() => adjustStock([{ slug: p.slug, qty: 20 }], 1)}dir="ltr">+20</button>
            </div>
          ))}
        </section>
      </div>
    </>
  )
}
