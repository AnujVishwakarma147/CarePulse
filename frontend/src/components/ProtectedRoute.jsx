import { useContext } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { AppContext } from '../context/AppContextValue'

const ProtectedRoute = ({ children }) => {
  const { token } = useContext(AppContext)
  const location = useLocation()

  if (!token) {
    return <Navigate to='/login?mode=login' replace state={{ from: location.pathname }} />
  }
  return children
}

export default ProtectedRoute
