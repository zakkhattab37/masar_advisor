import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Navbar, Nav, Container } from 'react-bootstrap'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faHome, faMapMarkerAlt, faRoute, faMapMarkedAlt,
  faCog, faBell, faQuestionCircle, faPhone, faSignInAlt, faSignOutAlt, faUserCircle
} from '@fortawesome/free-solid-svg-icons'
import logo from '../assets/images/logo.png'
import logo_text from '../assets/images/logo_text.png'
import { useAuth } from '../context/AuthContext'
import './NavBar.css'

function NavBar({ onToggleSidebar, sidebarOpen }) {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const navItems = [
    { path: '/',              label: 'Home',         icon: faHome },
    { path: '/route-search',  label: 'Route Search', icon: faRoute },
    { path: '/saved-places',  label: 'Saved Places', icon: faMapMarkerAlt },
    { path: '/maps-network',  label: 'Maps & Network', icon: faMapMarkedAlt },
    { path: '/admin-login',   label: 'Admin',        icon: faCog },
  ]

  return (
    <>
      {/* Top bar */}
      <div className="top-bar animate__animated animate__slideInDown">
        <Container fluid>
          <div className="d-flex justify-content-between align-items-center">
            <span className="top-bar-promo">
              🚇 MASAR Advisor — Smart public transport routing for Cairo commuters
            </span>
            <div className="top-bar-links">
              <a href="#help"><FontAwesomeIcon icon={faQuestionCircle} className="me-1" />Need Help?</a>
              <a href="#contact"><FontAwesomeIcon icon={faPhone} className="me-1" />Contact Us</a>
            </div>
          </div>
        </Container>
      </div>

      {/* Main navbar */}
      <Navbar bg="white" variant="light" expand="lg" className="main-navbar shadow-sm">
        <Container fluid>
          {/* Hamburger Menu Button */}
          <button
            className={`sidebar-toggle-nav ${sidebarOpen ? 'open' : ''}`}
            onClick={onToggleSidebar}
            aria-label="Toggle Sidebar"
          >
            <span></span>
            <span></span>
            <span></span>
          </button>

          <Navbar.Brand as={Link} to="/" className="d-flex align-items-center gap-2">
            <img src={logo} alt="Masar Advisor Logo" className="brand-logo" />
            <img src={logo_text} alt="Masar Advisor" className="brand-text" />
          </Navbar.Brand>

          <Navbar.Toggle aria-controls="main-navbar-nav" />

          <Navbar.Collapse id="main-navbar-nav">
            <Nav className="ms-auto align-items-center">
              {navItems.map((item) => (
                <Nav.Link
                  key={item.path}
                  as={Link}
                  to={item.path}
                  className={`nav-item-link ${location.pathname === item.path ? 'active' : ''}`}
                >
                  <FontAwesomeIcon icon={item.icon} className="me-2" />
                  {item.label}
                </Nav.Link>
              ))}

              {/* Action buttons */}
              <div className="navbar-actions">
                <button className="btn-icon" title="Notifications">
                  <span className="notif-dot"></span>
                  <FontAwesomeIcon icon={faBell} size="lg" />
                </button>

                {user ? (
                  <button className="navbar-login-btn logout" onClick={handleLogout} title={`Logout (${user.name || user.email})`}>
                    <FontAwesomeIcon icon={faSignOutAlt} className="me-1" />
                    Logout
                  </button>
                ) : (
                  <Link to="/login" className="navbar-login-btn">
                    <FontAwesomeIcon icon={faSignInAlt} className="me-1" />
                    Login
                  </Link>
                )}
              </div>
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>
    </>
  )
}

export default NavBar
