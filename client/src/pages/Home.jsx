import { useState } from 'react'
import { Container, Row, Col, Form, Button, Card, Badge } from 'react-bootstrap'
import { useOutletContext } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import MapComponent from '../components/MapComponent'
import './Home.css'

function Home() {
  const [startLocation, setStartLocation] = useState('')
  const [destination, setDestination] = useState('')
  const [mapMarkers, setMapMarkers] = useState([
    { longitude: 31.2357, latitude: 30.0444, label: '🏛️', color: '#1C74E9' },
    { longitude: 31.2500, latitude: 30.0500, label: '🚇', color: '#28a745' }
  ])
  const { sidebarOpen } = useOutletContext()


  const handleSearch = (e) => {
    e.preventDefault()
    console.log('Searching from:', startLocation, 'to:', destination)
  }


  const recentSearches = [
    { from: 'Dokki Tahrir Square', to: 'Optimized route with step-by-step guidance', badge: 'Popular' },
    { from: 'Nasr City Heliopolis', to: 'Optimized route options with step-by-step guidance', badge: 'Balanced' },
    { from: 'Shoubra Mohandessin', to: 'Optimized route options with step-by-step guidance', badge: 'Cheapest' },
    { from: 'Nasr City Heliopolis', to: 'Optimized route options with step-by-step guidance', badge: 'Fastest' }
  ]

  const suggestions = [
    'Consider Metro first during peak hours.',
    'Balanced routes reduce uncertainty and walking.',
    'Accessibility mode available in settings',
    'Offline mode indicator enabled',
    'Public transport only (no taxis)'
  ]

  return (
    <div className="home-layout">
      <Container fluid>
        <Row>
          {/* Sidebar */}
          <Col lg={2}>
            <Sidebar sidebarOpen={sidebarOpen} />
          </Col>

          {/* Main Content */}
          <Col lg={sidebarOpen ? 10 : 12} className={`main-col ${sidebarOpen ? 'main-col-with-sidebar' : 'full-width'}`}>
            <div className="main-content-area">
              {/* Hero Section */}
              <div className="hero-section-home">
                <h1 className="hero-title">Cairo's Smarter Way to Move</h1>
                <p className="hero-subtitle">
                  Move smarter across Egypt's busiest city — no taxis, no ride-hailing, only real public transport.
                </p>
                <p className="hero-description">
                  Instantly compare routes by speed, price, and transfers, and get simple, reliable directions every time.
                </p>
              </div>

              <Row>
                {/* Search Section */}
                <Col lg={8}>
                  <Card className="search-card">
                    <Card.Body>
                      <div className="search-header">
                        <span className="search-icon">🎯</span>
                        <span className="search-title">Manage Your Trip, Let We Good</span>
                        <span className="gps-icon ms-auto">📍 GPS</span>
                      </div>

                      <Form onSubmit={handleSearch} className="mt-4">
                        <Form.Group className="mb-3">
                          <div className="input-with-icon">
                            <span className="input-icon">📍</span>
                            <Form.Control
                              type="text"
                              placeholder="Start Location (e.g. Dokki Station)"
                              value={startLocation}
                              onChange={(e) => setStartLocation(e.target.value)}
                              className="location-input"
                            />
                          </div>
                        </Form.Group>

                        <Form.Group className="mb-4">
                          <div className="input-with-icon">
                            <span className="input-icon">📍</span>
                            <Form.Control
                              type="text"
                              placeholder="Destination"
                              value={destination}
                              onChange={(e) => setDestination(e.target.value)}
                              className="location-input"
                            />
                          </div>
                        </Form.Group>

                        <Button type="submit" className="btn-search w-100 mb-3">
                          🔍 Search Public Transportation Routes
                        </Button>

                        <div className="d-flex gap-2 mb-3">
                          <Button variant="outline-primary" className="flex-fill">
                            🗺️ Plan Your Trip
                          </Button>
                          <Button variant="outline-secondary" className="flex-fill">
                            📱 Voice Navigation Guidance
                          </Button>
                          <Button variant="outline-secondary">
                            🚌 Route Map
                          </Button>
                        </div>

                        <div className="transport-modes">
                          <Badge bg="light" text="dark">🚇 Metro</Badge>
                          <Badge bg="light" text="dark">🚌 Bus</Badge>
                          <Badge bg="light" text="dark">🚐 Minibus</Badge>
                        </div>

                        <Button variant="success" className="w-100 mt-3">
                          🎯 Filters
                        </Button>
                      </Form>
                    </Card.Body>
                  </Card>

                  {/* Recent Searches */}
                  <Card className="mt-4">
                    <Card.Body>
                      <div className="d-flex justify-content-between align-items-center mb-3">
                        <h5 className="mb-0">Recent Searches</h5>
                        <small className="text-muted">Jump back to a route with one tap</small>
                      </div>

                      {recentSearches.map((search, index) => (
                        <div key={index} className="recent-search-item">
                          <div className="d-flex align-items-start">
                            <span className="me-2">🔄</span>
                            <div className="flex-grow-1">
                              <div className="d-flex align-items-center gap-2">
                                <span className="text-muted small">Last used</span>
                                <Badge bg="secondary">{search.badge}</Badge>
                              </div>
                              <div className="fw-bold">{search.from}</div>
                              <div className="text-muted small">{search.to}</div>
                            </div>
                            <span className="ms-2">→</span>
                          </div>
                        </div>
                      ))}
                    </Card.Body>
                  </Card>

                  {/* Map Section */}
                  <Card className="mt-4">
                    <Card.Body>
                      <h5 className="mb-3">📍 Cairo Transit Map</h5>
                      <MapComponent 
                        center={[31.2357, 30.0444]}
                        zoom={11}
                        markers={mapMarkers}
                        height="450px"
                      />
                    </Card.Body>
                  </Card>
                </Col>

                {/* Right Sidebar - Insights & Suggestions */}
                <Col lg={4}>
                  <Card className="insights-card mb-3">
                    <Card.Body>
                      <div className="d-flex justify-content-between align-items-center mb-3">
                        <h6 className="mb-0">📊 Transport Insights</h6>
                        <small className="text-primary">View All</small>
                      </div>
                      
                      <div className="insight-item">
                        <div className="d-flex justify-content-between">
                          <span>Metro Efficiency</span>
                          <span className="text-success">High</span>
                        </div>
                      </div>
                      
                      <div className="insight-item">
                        <div className="d-flex justify-content-between">
                          <span>Average Bus Time</span>
                          <span>8:50 EGP</span>
                        </div>
                      </div>
                      
                      <div className="insight-item">
                        <div className="d-flex justify-content-between">
                          <span>Peak Traffic Hours</span>
                          <span className="text-danger">8:00 A.M - 10:00 A.M</span>
                        </div>
                      </div>
                    </Card.Body>
                  </Card>

                  <Card className="suggestions-card">
                    <Card.Body>
                      <h6 className="mb-3">Did you know?</h6>
                      <p className="small">
                        Using the Metro saves an average of 30 minutes during peak hours in Cairo
                      </p>
                      
                      <h6 className="mt-4 mb-3">Smart suggestions</h6>
                      {suggestions.map((suggestion, index) => (
                        <div key={index} className="suggestion-item">
                          <span className="me-2">✓</span>
                          <span className="small">{suggestion}</span>
                        </div>
                      ))}

                      <div className="mt-4">
                        <Button variant="outline-primary" size="sm" className="me-2">
                          🚦 Traffic
                        </Button>
                        <Button variant="outline-primary" size="sm" className="me-2">
                          💰 Fare Calc
                        </Button>
                        <Button variant="outline-primary" size="sm" className="me-2">
                          🔄 Compare
                        </Button>
                        <Button variant="outline-primary" size="sm">
                          ⚙️ Settings
                        </Button>
                      </div>

                      <div className="mt-3 text-center small text-muted">
                        ❤️ Built for clarity, Safety, and speed.
                      </div>

                      <div className="mt-2 d-flex justify-content-center gap-3 small">
                        <span>❤️ Public transport only</span>
                        <span>🎯 Cairo-focused</span>
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
              </Row>
            </div>
          </Col>
        </Row>
      </Container>
    </div>
  )
}

export default Home
