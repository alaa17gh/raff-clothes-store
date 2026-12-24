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
import { Toasts } from '@raff/core/toast'
import { AnnounceBar, BackToTop, LivePopup } from './components/Extras'

function ScrollTop() {
  const { pathname } = useLocation()
  useEffect(() => { if (pathname !== '/') window.scrollTo(0, 0) }, [pathname])
  return null
}

export default function App() {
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
