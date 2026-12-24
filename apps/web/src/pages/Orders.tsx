import { Link } from 'react-router-dom'
import { loadOrders } from '@raff/core/orders'
import { STATUS_LABEL } from './OrderPage'
import { iqd } from '@raff/core/format'

export default function Orders() {
  const list = loadOrders()
  return (
    <div className="page narrow">
      <div className="page-head"><h1>طلباتي</h1><p>الطلبات المحفوظة على هذا الجهاز.</p></div>
      {!list.length ? (
        <div className="empty-in"><p>ما عندك طلبات للحين.</p><Link className="btn btn-dark" to="/products">ابدأ التسوّق</Link></div>
      ) : (
        <ul className="orders">
          {list.map((o) => (
            <li key={o.no}>
              <Link to={`/order/${o.no}`}>
                <b className="mono">{o.no}</b>
                <span>{new Date(o.createdAt).toLocaleDateString('ar-IQ-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' })} · {o.lines.reduce((n, l) => n + l.qty, 0)} قطع</span>
                <em className={`badge-s ${o.status}`}>{STATUS_LABEL[o.status]}</em>
                <strong>{iqd(o.total)}</strong>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
