import { useState, type FormEvent } from 'react'
import { NavLink, Outlet, Link } from 'react-router-dom'

export const ADMIN_PASS = 'raff2027'
const SKEY = 'raff-admin-session'

const links: [string, string, string][] = [
  ['/admin', '📊', 'لوحة التحكم'],
  ['/admin/products', '👕', 'المنتجات'],
  ['/admin/orders', '📦', 'الطلبات'],
  ['/admin/coupons', '🏷️', 'الكوبونات'],
  ['/admin/inbox', '✉️', 'الرسائل والنشرة'],
  ['/admin/settings', '⚙️', 'إعدادات الموقع'],
]

export default function AdminLayout() {
  const [ok, setOk] = useState(() => sessionStorage.getItem(SKEY) === '1')
  const [pw, setPw] = useState('')
  const [bad, setBad] = useState(false)
  const [menu, setMenu] = useState(false)
  const login = (e: FormEvent) => {
    e.preventDefault()
    if (pw === ADMIN_PASS) { sessionStorage.setItem(SKEY, '1'); setOk(true) } else setBad(true)
  }
  if (!ok) {
    return (
      <div className="ad-login">
        <form onSubmit={login} className="ad-login-box">
          <span className="logo small">RAFF</span>
          <h1>لوحة الإدارة</h1>
          <label className={`field ${bad ? 'bad' : ''}`}>
            <span>كلمة المرور</span>
            <input type="password" autoFocus value={pw} onChange={(e) => { setPw(e.target.value); setBad(false) }} dir="ltr" />
            {bad && <small>كلمة المرور غير صحيحة</small>}
          </label>
          <button className="btn btn-green">دخول</button>
          <p className="note">موقع تجريبي — كلمة المرور: <b dir="ltr">{ADMIN_PASS}</b></p>
          <Link to="/" className="link-center">← العودة للمتجر</Link>
        </form>
      </div>
    )
  }
  return (
    <div className="ad">
      <aside className={`ad-side ${menu ? 'open' : ''}`}>
        <span className="logo small">RAFF</span>
        <small>لوحة الإدارة</small>
        <nav onClick={() => setMenu(false)}>
          {links.map(([to, ic, t]) => (
            <NavLink key={to} to={to} end={to === '/admin'}><i>{ic}</i>{t}</NavLink>
          ))}
        </nav>
        <div className="ad-side-foot">
          <Link to="/" target="_blank">فتح المتجر ↗</Link>
          <button onClick={() => { sessionStorage.removeItem(SKEY); setOk(false) }}>تسجيل الخروج</button>
        </div>
      </aside>
      <div className="ad-main">
        <button className="ad-burger" onClick={() => setMenu(!menu)} aria-label="القائمة">☰</button>
        <Outlet />
      </div>
    </div>
  )
}
