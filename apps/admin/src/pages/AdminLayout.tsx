import { useEffect, useState, type FormEvent } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { adminLogin, clearAdminPass, remoteMode, setAdminPass, refresh } from '@raff/core/remote'

const SKEY = 'raff-admin-session'
export const STORE_URL: string = (import.meta.env.VITE_STORE_URL as string) || 'http://localhost:5173'

const links: [string, string, string][] = [
  ['/', '📊', 'لوحة التحكم'],
  ['/products', '👕', 'المنتجات'],
  ['/orders', '📦', 'الطلبات'],
  ['/coupons', '🏷️', 'الكوبونات'],
  ['/inbox', '✉️', 'الرسائل والنشرة'],
  ['/settings', '⚙️', 'إعدادات الموقع'],
]

export default function AdminLayout() {
  const [ok, setOk] = useState(() => sessionStorage.getItem(SKEY) === '1' && !!sessionStorage.getItem('raff-admin-pass'))
  const [pw, setPw] = useState('')
  const [msg, setMsg] = useState('')
  const [menu, setMenu] = useState(false)
  const offline = remoteMode() === 'local'
  useEffect(() => { if (ok) { refresh(); window.addEventListener('focus', refresh); return () => window.removeEventListener('focus', refresh) } }, [ok])

  const login = async (e: FormEvent) => {
    e.preventDefault()
    const r = await adminLogin(pw)
    if (r === 'ok') { setAdminPass(pw); sessionStorage.setItem(SKEY, '1'); setOk(true) }
    else setMsg(r === 'offline' ? 'الخادم غير متصل. شغّل: pnpm dev' : 'كلمة المرور غير صحيحة')
  }
  if (!ok) {
    return (
      <div className="ad-login">
        <form onSubmit={login} className="ad-login-box">
          <span className="logo small">RAFF</span>
          <h1>لوحة الإدارة</h1>
          <label className={`field ${msg ? 'bad' : ''}`}>
            <span>كلمة المرور</span>
            <input type="password" autoFocus value={pw} onChange={(e) => { setPw(e.target.value); setMsg('') }} dir="ltr" />
            {msg && <small>{msg}</small>}
          </label>
          <button className="btn btn-green">دخول</button>
          {import.meta.env.DEV && <p className="note">محلياً — كلمة المرور: <b dir="ltr">raff2027</b></p>}
          <a href={STORE_URL} className="link-center">← العودة للمتجر</a>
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
            <NavLink key={to} to={to} end={to === '/'}><i>{ic}</i>{t}</NavLink>
          ))}
        </nav>
        <div className="ad-side-foot">
          <a href={STORE_URL} target="_blank" rel="noreferrer">فتح المتجر ↗</a>
          <button onClick={() => { sessionStorage.removeItem(SKEY); clearAdminPass(); setOk(false) }}>تسجيل الخروج</button>
        </div>
      </aside>
      <div className="ad-main">
        <button className="ad-burger" onClick={() => setMenu(!menu)} aria-label="القائمة">☰</button>
        {offline && <div className="ad-warn">⚠️ الخادم غير متصل — التعديلات تُحفظ على هذا المتصفح فقط ولن تصل للمتجر. شغّل <b dir="ltr">pnpm dev</b>.</div>}
        <Outlet />
      </div>
    </div>
  )
}
