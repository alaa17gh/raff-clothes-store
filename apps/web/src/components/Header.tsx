import { Link, NavLink } from 'react-router-dom'
import { useCart } from '../cart'
import { useWishlist } from '../wishlist'

export function Logo() {
  return <Link to="/" className="logo" aria-label="RAFF — الرئيسية">RAFF</Link>
}

export default function Header() {
  const { count } = useCart()
  const wl = useWishlist().length
  return (
    <header className="header">
      <nav className="nav nav-start">
        <NavLink to="/" end>الرئيسية</NavLink>
        <NavLink to="/products">كل المنتجات</NavLink>
        <NavLink to="/about" className="nav-opt">من نحن</NavLink>
        <NavLink to="/contact" className="nav-opt">تواصل</NavLink>
      </nav>
      <Logo />
      <nav className="nav nav-end">
        <NavLink to="/wishlist" className="cart-link nav-opt" aria-label={`المفضّلة، ${wl}`}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" /></svg>
          {wl > 0 && <b className="badge">{wl}</b>}
        </NavLink>
        <NavLink to="/cart" className="cart-link" aria-label={`السلة، ${count} قطع`}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M6 7h12l-1 13H7L6 7Z" /><path d="M9 7a3 3 0 0 1 6 0" />
          </svg>
          <span>السلة</span>
          {count > 0 && <b className="badge">{count}</b>}
        </NavLink>
      </nav>
    </header>
  )
}
