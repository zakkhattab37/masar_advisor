import { Link, useLocation } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faHome, faRoute, faMapMarkerAlt, faMapMarkedAlt, faShieldAlt
} from '@fortawesome/free-solid-svg-icons'
import homeLogo from '../assets/images/home_logo.svg'
import './Sidebar.css'

function Sidebar({ sidebarOpen }) {
  const location = useLocation()

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/'
    return location.pathname.startsWith(path)
  }

  const sidebarItems = [
    { path: '/',             label: 'Home',          icon: faHome,         svgIcon: true },
    { path: '/route-search', label: 'Route Search',  icon: faRoute,        svgIcon: false },
    { path: '/saved-places', label: 'Saved Places',  icon: faMapMarkerAlt, svgIcon: false },
    { path: '/maps-network', label: 'Maps & Network',icon: faMapMarkedAlt, svgIcon: false },
    { path: '/admin-login',  label: 'Admin Panel',   icon: faShieldAlt,    svgIcon: false },
  ]

  return (
    <div className={`sidebar-col ${sidebarOpen ? 'show' : 'hide'}`}>
      <div className="sidebar">
        {sidebarItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`sidebar-item ${isActive(item.path) ? 'active' : ''}`}
          >
            <span className="icon">
              {item.path === '/' ? (
                <img src={homeLogo} alt="home" />
              ) : (
                <FontAwesomeIcon icon={item.icon} />
              )}
            </span>
            <span>{item.label}</span>
          </Link>
        ))}
      </div>
    </div>
  )
}

export default Sidebar
