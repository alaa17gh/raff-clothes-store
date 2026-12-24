import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { loadOrders, putOrder, STEPS, trackStep, type Order } from '@raff/core/orders'
import { adjustStock } from '@raff/core/products'
import { STATUS_LABEL } from './labels'
import { iqd } from '@raff/core/format'
import { toast } from '@raff/core/toast'

const METHOD = { card: 'بطاقة', zaincash: 'زين كاش', cod: 'عند الاستلام' } as const

export default function AdminOrders() {
  const [tick, setTick] = useState(0)
  const [sp, setSp] = useSearchParams()
  const [filter, setFilter] = useState('all')
  const [q, setQ] = useState('')
  const orders = useMemo(() => loadOrders().sort((a, b) => b.createdAt - a.createdAt), [tick])
  const sel = orders.find((o) => o.no === sp.get('no')) ?? null
  const list = orders.filter((o) => (filter === 'all' || o.status === filter) && (!q.trim() || (o.no + o.customer.name + o.customer.phone).toLowerCase().includes(q.trim().toLowerCase())))
  const upd = (o: Order) => { putOrder(o); setTick(tick + 1) }

  const csv = () => {
    const rows = [['رقم الطلب', 'التاريخ', 'الاسم', 'الهاتف', 'المدينة', 'الحالة', 'الدفع', 'الإجمالي']]
    list.forEach((o) => rows.push([o.no, new Date(o.createdAt).toLocaleString('en-GB'), o.customer.name, o.customer.phone, o.customer.city, STATUS_LABEL[o.status], METHOD[o.method], String(o.total)]))
    const blob = new Blob(['\ufeff' + rows.map((r) => r.map((c) => `"${c}"`).join(',')).join('\n')], { type: 'text/csv;charset=utf-8' })
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'raff-orders.csv'; a.click()
  }

  return (
    <>
      <div className="ad-head">
        <h1>الطلبات <small>{orders.length}</small></h1>
        <div className="ad-actions">
          <input className="ad-search" placeholder="رقم الطلب أو الاسم أو الهاتف…" value={q} onChange={(e) => setQ(e.target.value)} />
          <select className="ad-search" value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="all">كل الحالات</option>
            {Object.entries(STATUS_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <button className="btn btn-ghost" onClick={csv}>تصدير CSV</button>
        </div>
      </div>
      {!list.length && <div className="ad-card"><p className="muted">لا توجد طلبات. من لوحة التحكم تقدر تولّد طلبات تجريبية.</p></div>}
      {!!list.length && (
        <div className="ad-tablewrap">
          <table className="ad-table click">
            <thead><tr><th>الطلب</th><th>الزبون</th><th>المدينة</th><th>التاريخ</th><th>الدفع</th><th>الحالة</th><th>المرحلة</th><th>الإجمالي</th></tr></thead>
            <tbody>
              {list.map((o) => {
                const st = trackStep(o)
                return (
                  <tr key={o.no} onClick={() => setSp({ no: o.no })}>
                    <td><b dir="ltr">{o.no}</b>{o.demo && <em className="tagx">تجريبي</em>}</td>
                    <td>{o.customer.name}</td><td>{o.customer.city}</td>
                    <td>{new Date(o.createdAt).toLocaleDateString('en-GB')}</td>
                    <td>{METHOD[o.method]}</td>
                    <td><span className={`st st-${o.status}`}>{STATUS_LABEL[o.status]}</span></td>
                    <td>{st >= 0 ? STEPS[st] : '—'}</td>
                    <td>{iqd(o.total)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {sel && (
        <div className="ad-modal" onClick={(e) => e.target === e.currentTarget && setSp({})}>
          <div className="ad-dialog narrow" role="dialog">
            <div className="ad-dialog-head"><h2 dir="ltr">{sel.no}</h2><button onClick={() => setSp({})} aria-label="إغلاق">✕</button></div>
            <div className="ad-detail">
              <div className="two">
                <div><h4>الزبون</h4><p>{sel.customer.name}<br /><span dir="ltr">{sel.customer.phone}</span><br />{sel.customer.city} — {sel.customer.address}{sel.customer.note && <><br />ملاحظة: {sel.customer.note}</>}</p></div>
                <div><h4>الطلب</h4><p>{new Date(sel.createdAt).toLocaleString('en-GB')}<br />الدفع: {METHOD[sel.method]}{sel.payment?.last4 && ` •••• ${sel.payment.last4}`}<br />الحالة: <span className={`st st-${sel.status}`}>{STATUS_LABEL[sel.status]}</span></p></div>
              </div>
              <h4>القطع</h4>
              <table className="ad-table"><tbody>
                {sel.lines.map((l, i) => <tr key={i}><td>{l.name}</td><td>{l.size}</td><td>×{l.qty}</td><td>{iqd(l.price * l.qty)}</td></tr>)}
              </tbody></table>
              <div className="sum">
                <span>المجموع</span><b>{iqd(sel.subtotal)}</b>
                {sel.discount > 0 && <><span>خصم {sel.coupon}</span><b>−{iqd(sel.discount)}</b></>}
                <span>التوصيل</span><b>{sel.shipping ? iqd(sel.shipping) : 'مجاني'}</b>
                <span>الإجمالي</span><b className="big">{iqd(sel.total)}</b>
              </div>
              <h4>مرحلة التوصيل</h4>
              <div className="steps-edit">
                {STEPS.map((s, i) => (
                  <button key={s} disabled={sel.status === 'cancelled'} className={`amini ${trackStep(sel) === i ? 'on' : ''}`} onClick={() => { upd({ ...sel, fulfil: i }); toast('تم تحديث المرحلة') }}>{s}</button>
                ))}
              </div>
            </div>
            <div className="ad-dialog-foot">
              {sel.status === 'cod_pending' && <button className="btn btn-green" onClick={() => { upd({ ...sel, status: 'paid', payment: { ref: 'COD', at: Date.now() } }); toast('تم تأكيد استلام المبلغ') }}>تأكيد استلام المبلغ</button>}
              {sel.status === 'pending_payment' && <button className="btn btn-green" onClick={() => { upd({ ...sel, status: 'paid', payment: { ref: 'ADMIN', at: Date.now() } }); toast('تم اعتبار الطلب مدفوعاً') }}>اعتباره مدفوعاً</button>}
              {sel.status !== 'cancelled' && <button className="btn btn-ghost danger" onClick={() => { if (confirm('إلغاء الطلب وإرجاع الكميات للمخزون؟')) { upd({ ...sel, status: 'cancelled' }); if (!sel.demo) adjustStock(sel.lines, 1); toast('تم الإلغاء') } }}>إلغاء الطلب</button>}
              <button className="btn btn-ghost" onClick={() => window.print()}>طباعة</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
