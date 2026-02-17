import { useState } from 'react'
import { Container, Row, Col, Card, Button, ButtonGroup, Badge, ListGroup } from 'react-bootstrap'
import { useOutletContext } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import MapComponent from '../components/MapComponent'
import './AdminDashboard.css'

function AdminDashboard() {
  const { sidebarOpen } = useOutletContext()
  const [activeTab, setActiveTab] = useState('overview')
  const [routeMarkers] = useState([
    { longitude: 31.2357, latitude: 30.0444, label: '🚇', color: '#1C74E9' },
    { longitude: 31.2500, latitude: 30.0500, label: '🚌', color: '#28a745' },
    { longitude: 31.2200, latitude: 30.0600, label: '🚐', color: '#ffc107' }
  ])

  const dashboardStats = [
    { label: 'Total Users', value: '1,234', change: '+12%', icon: '👥', positive: true },
    { label: 'Active Routes', value: '456', change: '+8%', icon: '🛣️', positive: true },
    { label: 'Saved Places', value: '2,890', change: '+15%', icon: '📍', positive: true },
    { label: 'API Calls', value: '45.2K', change: '+23%', icon: '📊', positive: true }
  ]

  const recentActivity = [
    { id: 1, user: 'John Doe', action: 'Created new route', time: '5 min ago' },
    { id: 2, user: 'Jane Smith', action: 'Saved new place', time: '12 min ago' },
    { id: 3, user: 'Mike Johnson', action: 'Updated profile', time: '23 min ago' },
    { id: 4, user: 'Sarah Williams', action: 'Deleted route', time: '1 hour ago' },
    { id: 5, user: 'Tom Brown', action: 'Exported data', time: '2 hours ago' }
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
              <Container fluid style={{ maxWidth: '1600px' }}>
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <h1 className="display-5 fw-bold gradient-text mb-0">Admin Dashboard</h1>
        <div className="d-flex gap-2">
          <Button variant="primary">+ Add User</Button>
          <Button variant="outline-primary">Export Data</Button>
        </div>
      </div>

      <Card className="glass-effect border-0 mb-4">
        <Card.Body className="p-2">
          <ButtonGroup className="flex-wrap">
            <Button 
              variant={activeTab === 'overview' ? 'primary' : 'outline-primary'}
              onClick={() => setActiveTab('overview')}
            >
              📊 Overview
            </Button>
            <Button 
              variant={activeTab === 'users' ? 'primary' : 'outline-primary'}
              onClick={() => setActiveTab('users')}
            >
              👥 Users
            </Button>
            <Button 
              variant={activeTab === 'routes' ? 'primary' : 'outline-primary'}
              onClick={() => setActiveTab('routes')}
            >
              🛣️ Routes
            </Button>
            <Button 
              variant={activeTab === 'settings' ? 'primary' : 'outline-primary'}
              onClick={() => setActiveTab('settings')}
            >
              ⚙️ Settings
            </Button>
          </ButtonGroup>
        </Card.Body>
      </Card>

      {activeTab === 'overview' && (
        <>
          <Row className="g-4 mb-4">
            {dashboardStats.map((stat, index) => (
              <Col key={index} xs={12} sm={6} lg={3}>
                <Card className="glass-effect border-0 h-100">
                  <Card.Body>
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <span style={{ fontSize: '2rem' }}>{stat.icon}</span>
                      <Badge bg={stat.positive ? 'success' : 'danger'}>{stat.change}</Badge>
                    </div>
                    <div className="h2 text-primary mb-1">{stat.value}</div>
                    <Card.Text className="text-secondary small">{stat.label}</Card.Text>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>

          <Row className="g-4">
            <Col xs={12} lg={7}>
              <Card className="glass-effect border-0 h-100">
                <Card.Body>
                  <h5 className="mb-3">Recent Activity</h5>
                  <ListGroup variant="flush">
                    {recentActivity.map((activity) => (
                      <ListGroup.Item key={activity.id} className="bg-transparent border-secondary">
                        <div className="d-flex justify-content-between align-items-start">
                          <div>
                            <strong className="d-block">{activity.user}</strong>
                            <small className="text-secondary">{activity.action}</small>
                          </div>
                          <small className="text-secondary">{activity.time}</small>
                        </div>
                      </ListGroup.Item>
                    ))}
                  </ListGroup>
                </Card.Body>
              </Card>
            </Col>

            <Col xs={12} lg={5}>
              <Card className="glass-effect border-0 h-100">
                <Card.Body>
                  <h5 className="mb-3">System Status</h5>
                  <ListGroup variant="flush">
                    <ListGroup.Item className="bg-transparent border-secondary d-flex justify-content-between">
                      <span>API Server</span>
                      <Badge bg="success">● Online</Badge>
                    </ListGroup.Item>
                    <ListGroup.Item className="bg-transparent border-secondary d-flex justify-content-between">
                      <span>Database</span>
                      <Badge bg="success">● Online</Badge>
                    </ListGroup.Item>
                    <ListGroup.Item className="bg-transparent border-secondary d-flex justify-content-between">
                      <span>Cache Server</span>
                      <Badge bg="success">● Online</Badge>
                    </ListGroup.Item>
                    <ListGroup.Item className="bg-transparent border-secondary d-flex justify-content-between">
                      <span>Map Service</span>
                      <Badge bg="warning">● Degraded</Badge>
                    </ListGroup.Item>
                  </ListGroup>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </>
      )}

      {activeTab === 'users' && (
        <Card className="glass-effect border-0">
          <Card.Body className="text-center py-5">
            <h3>User Management</h3>
            <p className="text-secondary">User management interface will be implemented here</p>
          </Card.Body>
        </Card>
      )}

      {activeTab === 'routes' && (
        <>
          <Row className="g-4">
            <Col xs={12} lg={8}>
              <Card className="glass-effect border-0">
                <Card.Body>
                  <h5 className="mb-3">🗺️ Route Network Map</h5>
                  <MapComponent 
                    center={[31.2357, 30.0444]}
                    zoom={12}
                    markers={routeMarkers}
                    height="500px"
                  />
                </Card.Body>
              </Card>
            </Col>
            <Col xs={12} lg={4}>
              <Card className="glass-effect border-0">
                <Card.Body>
                  <h5 className="mb-3">Route Statistics</h5>
                  <ListGroup variant="flush">
                    <ListGroup.Item className="bg-transparent border-secondary d-flex justify-content-between">
                      <span>🚇 Metro Lines</span>
                      <Badge bg="primary">3</Badge>
                    </ListGroup.Item>
                    <ListGroup.Item className="bg-transparent border-secondary d-flex justify-content-between">
                      <span>🚌 Bus Routes</span>
                      <Badge bg="success">156</Badge>
                    </ListGroup.Item>
                    <ListGroup.Item className="bg-transparent border-secondary d-flex justify-content-between">
                      <span>🚐 Minibus Routes</span>
                      <Badge bg="warning">89</Badge>
                    </ListGroup.Item>
                    <ListGroup.Item className="bg-transparent border-secondary d-flex justify-content-between">
                      <span>📍 Total Stops</span>
                      <Badge bg="info">1,234</Badge>
                    </ListGroup.Item>
                  </ListGroup>
                  <Button variant="primary" className="w-100 mt-3">+ Add New Route</Button>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </>
      )}

      {activeTab === 'settings' && (
        <Card className="glass-effect border-0">
          <Card.Body className="text-center py-5">
            <h3>System Settings</h3>
            <p className="text-secondary">System settings interface will be implemented here</p>
          </Card.Body>
          </Card>
        )}
              </Container>
            </div>
          </Col>
        </Row>
      </Container>
    </div>
  )
}

export default AdminDashboard
