import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import SavedPlaces from './pages/SavedPlaces'
import MapsNetwork from './pages/MapsNetwork'
import RouteSearch from './pages/RouteSearch'
import AdminDashboard from './pages/AdminDashboard'
import AdminLogin from './pages/AdminLogin'
import './App.css'

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="saved-places" element={<SavedPlaces />} />
          <Route path="maps-network" element={<MapsNetwork />} />
          <Route path="route-search" element={<RouteSearch />} />
          <Route path="admin" element={<AdminDashboard />} />
        </Route>
        {/* Admin login is outside layout (full-screen) */}
        <Route path="/admin-login" element={<AdminLogin />} />
      </Routes>
    </Router>
  )
}

export default App
