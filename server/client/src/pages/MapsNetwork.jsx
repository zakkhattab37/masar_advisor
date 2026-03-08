import { useState } from 'react'
import { Container, Row, Col, Card, Button, ButtonGroup } from 'react-bootstrap'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { 
  faSubway, faBus, faShuttleVan, faMapMarkerAlt, faRoad, faMap, 
  faBolt, faTrafficLight, faSatellite, faMountain, faNetworkWired 
} from '@fortawesome/free-solid-svg-icons'
import { useOutletContext } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import MapComponent from '../components/MapComponent'
import './MapsNetwork.css'

function MapsNetwork() {
  const { sidebarOpen } = useOutletContext()
  const [selectedLayer, setSelectedLayer] = useState('traffic')
  const [networkMarkers] = useState([
    { longitude: 31.2357, latitude: 30.0444, label: <FontAwesomeIcon icon={faSubway} />, color: '#1C74E9' },
    { longitude: 31.2500, latitude: 30.0500, label: <FontAwesomeIcon icon={faBus} />, color: '#3C9C5C' },
    { longitude: 31.2200, latitude: 30.0600, label: <FontAwesomeIcon icon={faShuttleVan} />, color: '#C37507' },
    { longitude: 31.2400, latitude: 30.0300, label: <FontAwesomeIcon icon={faMapMarkerAlt} />, color: '#E31C1C' },
    { longitude: 31.2600, latitude: 30.0700, label: <FontAwesomeIcon icon={faMapMarkerAlt} />, color: '#8CADF1' }
  ])

  const networkStats = [
    { label: 'Active Routes', value: '24', icon: <FontAwesomeIcon icon={faRoad} /> },
    { label: 'Network Nodes', value: '156', icon: <FontAwesomeIcon icon={faMapMarkerAlt} /> },
    { label: 'Coverage Area', value: '450 km²', icon: <FontAwesomeIcon icon={faMap} /> },
    { label: 'Avg Speed', value: '45 km/h', icon: <FontAwesomeIcon icon={faBolt} /> }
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
              <h1 className="display-5 fw-bold gradient-text mb-2 animate__animated animate__fadeInDown">Maps & Network</h1>
      <p className="text-secondary mb-4 animate__animated animate__fadeIn animate__delay-1s">Explore routes, traffic patterns, and network analytics</p>

      <Card className="glass-effect border-0 mb-4 animate__animated animate__fadeInUp">
        <Card.Body>
          <h5 className="mb-3">Map Layers</h5>
          <ButtonGroup className="flex-wrap">
            <Button 
              variant={selectedLayer === 'traffic' ? 'primary' : 'outline-primary'}
              onClick={() => setSelectedLayer('traffic')}
            >
              <FontAwesomeIcon icon={faTrafficLight} className="me-2" /> Traffic
            </Button>
            <Button 
              variant={selectedLayer === 'satellite' ? 'primary' : 'outline-primary'}
              onClick={() => setSelectedLayer('satellite')}
            >
              <FontAwesomeIcon icon={faSatellite} className="me-2" /> Satellite
            </Button>
            <Button 
              variant={selectedLayer === 'terrain' ? 'primary' : 'outline-primary'}
              onClick={() => setSelectedLayer('terrain')}
            >
              <FontAwesomeIcon icon={faMountain} className="me-2" /> Terrain
            </Button>
            <Button 
              variant={selectedLayer === 'network' ? 'primary' : 'outline-primary'}
              onClick={() => setSelectedLayer('network')}
            >
              <FontAwesomeIcon icon={faNetworkWired} className="me-2" /> Network
            </Button>
          </ButtonGroup>
        </Card.Body>
      </Card>

      <Card className="glass-effect border-0 mb-4">
        <Card.Body>
          <h5 className="mb-3"><FontAwesomeIcon icon={faMap} className="me-2" /> Cairo Transit Network - {selectedLayer.charAt(0).toUpperCase() + selectedLayer.slice(1)} View</h5>
          <MapComponent 
            center={[31.2357, 30.0444]}
            zoom={12}
            markers={networkMarkers}
            height="500px"
          />
        </Card.Body>
      </Card>

      <h2 className="h4 mb-3">Network Statistics</h2>
      <Row className="g-4 mb-4">
        {networkStats.map((stat, index) => (
          <Col key={index} xs={6} md={3}>
            <Card className="glass-effect border-0 text-center h-100">
              <Card.Body>
                <div style={{ fontSize: '2.5rem' }}>{stat.icon}</div>
                <div className="h2 text-primary mb-1">{stat.value}</div>
                <Card.Text className="text-secondary small">{stat.label}</Card.Text>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      <Card className="glass-effect border-0">
        <Card.Body>
          <h5 className="mb-3">Network Information</h5>
          <Row className="g-3">
            <Col xs={12} md={6} lg={3}>
              <strong className="d-block">Last Updated:</strong>
              <span className="text-secondary">2 minutes ago</span>
            </Col>
            <Col xs={12} md={6} lg={3}>
              <strong className="d-block">Data Source:</strong>
              <span className="text-secondary">Real-time Traffic API</span>
            </Col>
            <Col xs={12} md={6} lg={3}>
              <strong className="d-block">Refresh Rate:</strong>
              <span className="text-secondary">Every 5 minutes</span>
            </Col>
            <Col xs={12} md={6} lg={3}>
              <strong className="d-block">Status:</strong>
              <span className="text-success fw-bold">● Active</span>
            </Col>
          </Row>
        </Card.Body>
      </Card>
            </div>
          </Col>
        </Row>
      </Container>
    </div>
  )
}

export default MapsNetwork
