import { useState } from 'react'
import { Container, Row, Col, Card, Button, Form, Badge } from 'react-bootstrap'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faHome, faBuilding, faCoffee, faMapMarkerAlt, faMap } from '@fortawesome/free-solid-svg-icons'
import { useOutletContext } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import MapComponent from '../components/MapComponent'
import './SavedPlaces.css'

function SavedPlaces() {
  const { sidebarOpen } = useOutletContext()
  const [places] = useState([
    {
      id: 1,
      name: 'Home',
      address: '123 Main Street, Nasr City',
      category: 'Residence',
      coordinates: { lat: 30.0444, lng: 31.2357 }
    },
    {
      id: 2,
      name: 'Office',
      address: '456 Business Ave, Downtown Cairo',
      category: 'Work',
      coordinates: { lat: 30.0500, lng: 31.2500 }
    },
    {
      id: 3,
      name: 'Favorite Cafe',
      address: '789 Coffee Lane, Zamalek',
      category: 'Food & Drink',
      coordinates: { lat: 30.0600, lng: 31.2200 }
    }
  ])

  const placeMarkers = places.map(place => ({
    longitude: place.coordinates.lng,
    latitude: place.coordinates.lat,
    label: place.category === 'Residence' ? <FontAwesomeIcon icon={faHome} /> : place.category === 'Work' ? <FontAwesomeIcon icon={faBuilding} /> : <FontAwesomeIcon icon={faCoffee} />,
    color: place.category === 'Residence' ? '#1C74E9' : place.category === 'Work' ? '#3C9C5C' : '#C37507'
  }))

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
              <h1 className="display-5 fw-bold gradient-text mb-2 animate__animated animate__fadeInDown">Saved Places</h1>
      <p className="text-secondary mb-4 animate__animated animate__fadeIn animate__delay-1s">Manage your favorite and frequently visited locations</p>

      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3 animate__animated animate__fadeInLeft">
        <Button variant="primary" size="lg">+ Add New Place</Button>
        <Form.Select className="glass-effect" style={{ maxWidth: '250px' }}>
          <option value="all">All Categories</option>
          <option value="residence">Residence</option>
          <option value="work">Work</option>
          <option value="food">Food & Drink</option>
          <option value="shopping">Shopping</option>
        </Form.Select>
      </div>

      <Row className="g-4">
        {places.map((place) => (
          <Col key={place.id} xs={12} md={6} lg={4}>
            <Card className="h-100 glass-effect border-0">
              <Card.Body>
                <div className="d-flex justify-content-between align-items-start mb-3">
                  <Card.Title className="mb-0">{place.name}</Card.Title>
                  <Badge bg="primary">{place.category}</Badge>
                </div>
                <Card.Text className="text-secondary mb-2">
                  <FontAwesomeIcon icon={faMapMarkerAlt} className="me-2" /> {place.address}
                </Card.Text>
                <Card.Text className="text-secondary small mb-3">
                  Lat: {place.coordinates.lat}, Lng: {place.coordinates.lng}
                </Card.Text>
                <div className="d-flex gap-2 flex-wrap">
                  <Button variant="outline-primary" size="sm">View on Map</Button>
                  <Button variant="outline-secondary" size="sm">Edit</Button>
                  <Button variant="outline-danger" size="sm">Delete</Button>
                </div>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Map View */}
      <Card className="mt-4 glass-effect border-0">
        <Card.Body>
          <h5 className="mb-3"><FontAwesomeIcon icon={faMap} className="me-2" /> Saved Places Map</h5>
          <MapComponent 
            center={[31.2357, 30.0444]}
            zoom={12}
            markers={placeMarkers}
            height="400px"
          />
        </Card.Body>
      </Card>

      {places.length === 0 && (
        <Card className="glass-effect border-0 text-center py-5">
          <Card.Body>
            <div style={{ fontSize: '4rem', opacity: 0.5 }}><FontAwesomeIcon icon={faMapMarkerAlt} /></div>
            <Card.Title className="h3 mt-3">No saved places yet</Card.Title>
            <Card.Text className="text-secondary mb-4">
              Start adding your favorite locations to see them here
            </Card.Text>
            <Button variant="primary" size="lg">Add Your First Place</Button>
          </Card.Body>
        </Card>
      )}
            </div>
          </Col>
        </Row>
      </Container>
    </div>
  )
}

export default SavedPlaces
