import { Link, useLocation } from 'react-router-dom'
import { Navbar, Nav, Container } from 'react-bootstrap'
import logo from '../assets/images/logo.png'
import logo_text from '../assets/images/logo_text.png'
import './NavBar.css'

function NavBar({ onToggleSidebar, sidebarOpen }) {
  const location = useLocation()

  const navItems = [
    { path: '/', label: 'Home', icon: '' },
    { path: '/saved-places', label: 'Saved Places', icon: '' },
    { path: '/maps-network', label: 'Route Search', icon: '' },
    { path: '/empty-route', label: 'Traffic Status', icon: '' },
    { path: '/admin', label: 'Maps & Networks', icon: '' },
    { path: '/preference', label: 'Preference', icon: '' }
  ]

  return (
    <>
      {/* Top bar */}
      <div className="top-bar">
        <Container fluid>
          <div className="d-flex justify-content-between align-items-center">
            <span className="top-bar-promo">Tell your friends about COGAR Store & Get 30% off for your next order</span>
            <div className="top-bar-links">
              <a href="#help">Need Help?</a>
              <a href="#contact">Contact Us</a>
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
                  {item.label}
                </Nav.Link>
              ))}
              
              {/* Action buttons */}
              <div className="navbar-actions">
                <button className="btn-icon" title="Settings">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="3"/>
                    <path d="M12 1v6m0 6v6m5.2-13.2l-4.2 4.2m0 6l4.2 4.2M23 12h-6m-6 0H1m18.2 5.2l-4.2-4.2m0-6l4.2-4.2"/>
                  </svg>
                </button>
                <button className="btn-icon" title="Notifications">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                    <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
                  </svg>
                </button>
              </div>
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>
    </>
  )
}

export default NavBar
