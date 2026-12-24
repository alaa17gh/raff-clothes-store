import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { getOrder, syncOrder, type Order } from '@raff/core/orders'
import { OrderCard, STATUS_LABEL } from './OrderPage'
import { iqd } from '@raff/core/format'

export default function Track() {
  const [no, setNo] = useState('')
  const [res, setRes] = useState<Order | null | undefined>(undefined)
  const go = async (e: FormEvent) => { e.preventDefault(); const l = getOrder(no); if (l) setRes(l); setRes((await syncOrder(no)) ?? null) }
  return (
    <div className="page narrow">
      <div className="page-head"><h1>تتبّع طلبك</h1><p>اكتب رقم الطلب اللي وصلك بعد التأكيد.</p></div>
      <form className="news-form" onSubmit={go}>
        <input dir="ltr" placeholder="RF-XXXXXX" value={no} onChange={(e) => setNo(e.target.value)} aria-label="رقم الطلب" />
        <button className="btn btn-dark">تتبّع</button>
      </form>
      {res === null && <p className="declined" style={{ marginTop: 20 }}>ما لقينا طلب بهذا الرقم على هذا الجهاز.</p>}
      {res && (
        <div className="receipt" style={{ marginTop: 24 }}>
          <div className="receipt-top"><b className="mono">{res.no}</b><span className={`badge-s ${res.status}`}>{STATUS_LABEL[res.status]}</span></div>
          <OrderCard o={res} />
          <div className="row total"><span>الإجمالي</span><b>{iqd(res.total)}</b></div>
          <Link className="btn btn-dark" to={`/order/${res.no}`}>تفاصيل الطلب</Link>
        </div>
      )}
    </div>
  )
}
