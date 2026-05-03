import { Navigate, useLocation } from 'react-router-dom'
import { useSocAuthStore } from '@/store/socAuthStore'

export default function SocProtectedRoute({ children }) {
  const { socToken } = useSocAuthStore()
  const location = useLocation()

  if (!socToken) {
    return <Navigate to="/soc-login" replace state={{ from: location }} />
  }

  return children
}