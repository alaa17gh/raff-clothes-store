import { Route, Routes } from 'react-router-dom'
import { Toasts } from '@raff/core/toast'
import AdminLayout from './pages/AdminLayout'
import Dashboard from './pages/Dashboard'
import AdminProducts from './pages/AdminProducts'
import AdminOrders from './pages/AdminOrders'
import { AdminCoupons, AdminInbox, AdminSettings } from './pages/AdminMisc'

export default function App() {
  return (
    <>
      <Routes>
        <Route element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="coupons" element={<AdminCoupons />} />
          <Route path="inbox" element={<AdminInbox />} />
          <Route path="settings" element={<AdminSettings />} />
          <Route path="*" element={<Dashboard />} />
        </Route>
      </Routes>
      <Toasts />
    </>
  )
}
