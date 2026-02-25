import { Container, Row, Col } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import logo from '../assets/images/logo.png'
import logo_text from '../assets/images/logo_text.png'
import './Footer.css'

function Footer({ sidebarOpen }) {
  const currentYear = new Date().getFullYear()

  return (
    <footer className={`main-footer ${sidebarOpen ? 'with-sidebar' : ''} animate__animated animate__fadeInUp`}>
      <Container>
        <Row className="align-items-start py-4">
          {/* Logo and Description */}
          <Col lg={4} md={12} className="mb-4 mb-lg-0">
            <div className="d-flex align-items-center gap-2 mb-3">
              <img src={logo} alt="Masar Advisor" className="footer-logo" />
              <img src={logo_text} alt="Masar Advisor" className="footer-logo-text" />
            </div>
            <p className="footer-tagline mb-2">Your Way Start From Here</p>
            <p className="footer-description">
              Empowering Egyptian commuters with precise, reliable, and cost-effective public transport route planning. A project by BIDT, HELWAN National University
            </p>
          </Col>

          {/* Quick Links */}
          <Col lg={2} md={4} sm={6} className="mb-4 mb-lg-0">
            <h6 className="footer-heading">Quick Links</h6>
            <ul className="footer-links">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/saved-places">Saved Places</Link></li>
              <li><Link to="/maps-network">Settings</Link></li>
              <li><Link to="/admin">Admin Login</Link></li>
            </ul>
          </Col>

          {/* Resources */}
          <Col lg={3} md={4} sm={6} className="mb-4 mb-lg-0">
            <h6 className="footer-heading">Resources</h6>
            <ul className="footer-links">
              <li><a href="#metro">Metro Lines Map</a></li>
              <li><a href="#fare">Bus Fare Guide</a></li>
              <li><a href="#university">University Project</a></li>
              <li><a href="#contact">Contact Us</a></li>
            </ul>
          </Col>

          {/* Help */}
          <Col lg={3} md={4} sm={6} className="mb-4 mb-lg-0">
            <h6 className="footer-heading">Help!</h6>
            <ul className="footer-links">
              <li><a href="#suggestions">Mail for Suggestions</a></li>
              <li>
                <a href="#chat">
                  Chat <span className="status-badge online">Coming Soon...</span>
                </a>
              </li>
              <li>
                <a href="#voice">
                  Voice <span className="status-badge">Coming Soon...</span>
                </a>
              </li>
            </ul>
          </Col>
        </Row>

        {/* Bottom Copyright */}
        <div className="footer-bottom">
          <p className="mb-0">
            ©{currentYear} MASAR Advisor. All rights reserved. Designed for Egyptian Cities.
          </p>
        </div>
      </Container>
    </footer>
  )
}

export default Footer
