import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import SavedPlaces from './pages/SavedPlaces'
import MapsNetwork from './pages/MapsNetwork'
import RouteSearch from './pages/RouteSearch'
import AdminDashboard from './pages/AdminDashboard'
import AdminLogin from './pages/AdminLogin'
import LoginRegister from './pages/LoginRegister'
import './App.css'

function ProtectedRoute({ children }) {
  const token = localStorage.getItem('token')
  if (!token) return <Navigate to="/admin-login" replace />
  return children
}

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="saved-places" element={<SavedPlaces />} />
          <Route path="maps-network" element={<MapsNetwork />} />
          <Route path="route-search" element={<RouteSearch />} />
          <Route path="admin" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
        </Route>
        {/* Admin login is outside layout (full-screen) */}
        <Route path="/admin-login" element={<AdminLogin />} />
        {/* User Login / Register page (full-screen) */}
        <Route path="/login" element={<LoginRegister />} />
      </Routes>
    </Router>
  )
}

export default App
