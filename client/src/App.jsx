import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import SavedPlaces from './pages/SavedPlaces'
import MapsNetwork from './pages/MapsNetwork'
import EmptyRouteResult from './pages/EmptyRouteResult'
import AdminDashboard from './pages/AdminDashboard'
import './App.css'

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="saved-places" element={<SavedPlaces />} />
          <Route path="maps-network" element={<MapsNetwork />} />
          <Route path="empty-route" element={<EmptyRouteResult />} />
          <Route path="admin" element={<AdminDashboard />} />
        </Route>
      </Routes>
    </Router>
  )
}

export default App
