import { Link, useLocation } from 'react-router-dom'
import homeLogo from '../assets/images/home_logo.svg'
import './Sidebar.css'

function Sidebar({ sidebarOpen }) {
  const location = useLocation()
  
  // Helper function to check if link is active
  const isActive = (path) => {
    if (path === '/') {
      return location.pathname === '/'
    }
    return location.pathname.startsWith(path)
  }

  return (
    <div className={`sidebar-col ${sidebarOpen ? 'show' : 'hide'}`}>
      <div className="sidebar">
        <Link to="/" className={`sidebar-item ${isActive('/') ? 'active' : ''}`}>
          <span className="icon">
            <img src={homeLogo} alt="home_logo" />
          </span>
          <span>Home</span>
        </Link>
        <Link to="/saved-places" className={`sidebar-item ${isActive('/saved-places') ? 'active' : ''}`}>
          <span className="icon">📍</span>
          <span>Saved Places</span>
        </Link>
        <Link to="/maps-network" className={`sidebar-item ${isActive('/maps-network') ? 'active' : ''}`}>
          <span className="icon">🔍</span>
          <span>Route Search</span>
        </Link>
        <Link to="/empty-route" className={`sidebar-item ${isActive('/empty-route') ? 'active' : ''}`}>
          <span className="icon">🚦</span>
          <span>Traffic status</span>
        </Link>
        <Link to="/admin" className={`sidebar-item ${isActive('/admin') ? 'active' : ''}`}>
          <span className="icon">👤</span>
          <span>Admin Panel</span>
        </Link>
      </div>
    </div>
  )
}

export default Sidebar
