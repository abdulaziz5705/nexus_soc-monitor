import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'

// Layout
import MainLayout from '@/components/layout/MainLayout'

// Pages
import Home from '@/pages/Home'
import Login from '@/pages/auth/Login'
import Register from '@/pages/auth/Register'
import ProductList from '@/pages/store/ProductList'
import ProductDetail from '@/pages/store/ProductDetail'
import Cart from '@/pages/store/Cart'
import Orders from '@/pages/store/Orders'
import Profile from '@/pages/profile/Profile'
import UploadPage from '@/pages/uploads/UploadPage'
import SecurityActivity from '@/pages/security/SecurityActivity'
import SocLogin from '@/pages/security/SocLogin'
import Blocked from '@/pages/errors/Blocked'
import NotFound from '@/pages/errors/NotFound'

// Guards
import SocProtectedRoute from '@/components/security/SocProtectedRoute'

function ProtectedRoute({ children }) {
  const { token } = useAuthStore()
  return token ? children : <Navigate to="/login" replace />
}

export default function AppRouter() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />

        {/* Demo site auth */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Store */}
        <Route path="/products" element={<ProductList />} />
        <Route path="/products/:id" element={<ProductDetail />} />

        {/* Customer protected */}
        <Route
          path="/cart"
          element={
            <ProtectedRoute>
              <Cart />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders"
          element={
            <ProtectedRoute>
              <Orders />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/uploads"
          element={
            <ProtectedRoute>
              <UploadPage />
            </ProtectedRoute>
          }
        />

        {/* SOC */}
        <Route path="/soc-login" element={<SocLogin />} />
        <Route
          path="/soc-monitor"
          element={
            <SocProtectedRoute>
              <SecurityActivity />
            </SocProtectedRoute>
          }
        />
      </Route>

      <Route path="/blocked" element={<Blocked />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}