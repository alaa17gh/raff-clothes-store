import { useState } from 'react'
import { Link } from 'react-router-dom'
import { bySlug, sizeLabelOf } from '@raff/core/products'
import { useCart } from '../cart'
import { freeFrom, iqd } from '@raff/core/format'
import { activeCoupons, totals } from '@raff/core/pricing'

export function Summary({ children }: { children?: React.ReactNode }) {
  const { subtotal, coupon } = useCart()
  const t = totals(subtotal, coupon)
  return (
    <>
      <div className="row"><span>المجموع</span><b>{iqd(t.subtotal)}</b></div>
      {t.discount > 0 && <div className="row disc"><span>خصم ({coupon})</span><b>− {iqd(t.discount)}</b></div>}
      <div className="row"><span>التوصيل</span><b>{t.shipping ? iqd(t.shipping) : 'مجاني'}</b></div>
      {children}
      <div className="row total"><span>الإجمالي</span><b>{iqd(t.total)}</b></div>
    </>
  )
}

export default function Cart() {
  const { lines, subtotal, coupon, applyCoupon, removeCoupon, setQty, remove, clear } = useCart()
  const [code, setCode] = useState('')
  const [msg, setMsg] = useState('')
  const t = totals(subtotal, coupon)
  if (!lines.length)
    return (
      <div className="page empty">
        <h1>السلة فارغة</h1>
        <p>ما أضفت أي قطعة للحين.</p>
        <Link className="btn btn-dark" to="/products">تصفّح المنتجات</Link>
      </div>
    )
  const apply = () => {
    if (!code.trim()) return
    if (applyCoupon(code)) { setMsg(''); setCode('') } else setMsg('الكود غير صحيح')
  }
  const toFree = freeFrom() - (subtotal - t.discount)
  return (
    <div className="page">
      <div className="page-head"><h1>السلة</h1><p>{lines.reduce((n, l) => n + l.qty, 0)} قطع</p></div>
      <div className="cart-grid">
        <div>
          {t.shipping > 0 && toFree > 0 && (
            <div className="ship-bar">
              <span>باقي {iqd(toFree)} ويصير التوصيل مجاني</span>
              <i><b style={{ width: `${Math.min(100, ((subtotal - t.discount) / freeFrom()) * 100)}%` }} /></i>
            </div>
          )}
          {t.shipping === 0 && <div className="ship-bar ok"><span>✓ توصيلك مجاني</span></div>}
          <ul className="cart-lines">
            {lines.map((l) => {
              const p = bySlug(l.slug)!
              return (
                <li key={l.slug + l.size} className="cart-line">
                  <Link to={`/product/${p.slug}`} className="cart-thumb" style={{ background: p.bg }}><img src={p.img} alt="" /></Link>
                  <div className="cart-info">
                    <Link to={`/product/${p.slug}`}><h3>{p.name}</h3></Link>
                    <span>{sizeLabelOf(l.slug)}: {l.size}</span>
                    <b>{iqd(p.price)}</b>
                  </div>
                  <div className="qty">
                    <button onClick={() => setQty(l.slug, l.size, l.qty - 1)} aria-label="نقصان">−</button>
                    <span>{l.qty}</span>
                    <button onClick={() => setQty(l.slug, l.size, l.qty + 1)} aria-label="زيادة">+</button>
                  </div>
                  <div className="cart-sum">{iqd(p.price * l.qty)}</div>
                  <button className="cart-x" onClick={() => remove(l.slug, l.size)} aria-label="حذف">✕</button>
                </li>
              )
            })}
          </ul>
          <button className="link-btn" onClick={() => confirm('تفريغ السلة؟') && clear()}>تفريغ السلة</button>
        </div>
        <aside className="summary">
          <h3>ملخّص الطلب</h3>
          <div className="coupon">
            {coupon ? (
              <div className="coupon-on">✓ <b>{coupon}</b> — {activeCoupons()[coupon]?.label ?? 'كود غير فعّال'}<button onClick={removeCoupon} aria-label="إزالة الكود">✕</button></div>
            ) : (
              <>
                <input value={code} onChange={(e) => setCode(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && apply()} placeholder="كود الخصم" dir="ltr" aria-label="كود الخصم" />
                <button className="btn btn-dark" onClick={apply}>تطبيق</button>
              </>
            )}
          </div>
          {msg && <small className="err">{msg}</small>}
          <Summary />
          <Link className="btn btn-green block" to="/checkout">إتمام الطلب</Link>
          <Link className="link-center" to="/products">متابعة التسوّق</Link>
        </aside>
      </div>
    </div>
  )
}
