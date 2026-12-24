import { Route, Routes, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import Header from './components/Header'
import Ticker from './components/Ticker'
import Home from './pages/Home'
import Products from './pages/Products'
import ProductPage from './pages/ProductPage'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import Pay from './pages/Pay'
import OrderPage from './pages/OrderPage'
import Track from './pages/Track'
import Orders from './pages/Orders'
import About from './pages/About'
import Contact from './pages/Contact'
import Faq from './pages/Faq'
import Footer from './components/Footer'
import Wishlist from './pages/Wishlist'
import { Toasts } from './toast'
import { AnnounceBar, BackToTop, LivePopup } from './components/Extras'
import AdminLayout from './admin/AdminLayout'
import Dashboard from './admin/Dashboard'
import AdminProducts from './admin/AdminProducts'
import AdminOrders from './admin/AdminOrders'
import { AdminCoupons, AdminInbox, AdminSettings } from './admin/AdminMisc'

function ScrollTop() {
  const { pathname } = useLocation()
  useEffect(() => { if (pathname !== '/') window.scrollTo(0, 0) }, [pathname])
  return null
}

export default function App() {
  const { pathname } = useLocation()
  if (pathname.startsWith('/admin')) {
    return (
      <>
        <Routes>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="coupons" element={<AdminCoupons />} />
            <Route path="inbox" element={<AdminInbox />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>
        </Routes>
        <Toasts />
      </>
    )
  }
  return (
    <>
      <ScrollTop />
      <AnnounceBar />
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/product/:slug" element={<ProductPage />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/pay/:no" element={<Pay />} />
          <Route path="/order/:no" element={<OrderPage />} />
          <Route path="/track" element={<Track />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/faq" element={<Faq />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="*" element={<div className="page empty"><h1>الصفحة غير موجودة</h1></div>} />
        </Routes>
      </main>
      <Footer />
      <Ticker />
      <Toasts />
      <LivePopup />
      <BackToTop />
    </>
  )
}
