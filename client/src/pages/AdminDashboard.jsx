import { useState } from 'react'
import { Container, Row, Col, Card, Button, ButtonGroup, Badge, ListGroup, Form, Table } from 'react-bootstrap'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faUsers, faRoad, faMapMarkerAlt, faChartBar, faCog,
  faSubway, faBus, faShuttleVan, faMap, faPlus, faEdit,
  faTrash, faMoneyBillWave, faBus as faBusAlt, faCheckCircle,
  faTimesCircle, faExclamationTriangle, faShieldAlt, faSave
} from '@fortawesome/free-solid-svg-icons'
import { useOutletContext, Link } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import './AdminDashboard.css'

// ── Mock data ─────────────────────────────────
const MOCK_USERS = [
  { id: 1, name: 'Ahmed Hassan',  email: 'ahmed@example.com', role: 'Admin',  status: 'Active',   joined: '2024-01-15' },
  { id: 2, name: 'Nour El-Din',   email: 'nour@example.com',  role: 'Editor', status: 'Active',   joined: '2024-02-20' },
  { id: 3, name: 'Sara Mahmoud',  email: 'sara@example.com',  role: 'Viewer', status: 'Inactive', joined: '2024-03-10' },
  { id: 4, name: 'Omar Khaled',   email: 'omar@example.com',  role: 'Editor', status: 'Active',   joined: '2024-04-05' },
]

const MOCK_ROUTES = [
  { id: 1, name: 'Dokki → Nasr City', type: 'bus',      line: 'Route 80',  stops: 9,  time: '28 min', fare: '6 EGP', status: 'Active' },
  { id: 2, name: 'Helwan → El-Marg',  type: 'metro',    line: 'Line 1',    stops: 35, time: '62 min', fare: '7 EGP', status: 'Active' },
  { id: 3, name: 'Shobra → Giza',     type: 'metro',    line: 'Line 2',    stops: 18, time: '35 min', fare: '7 EGP', status: 'Active' },
  { id: 4, name: 'Maadi → Zamalek',   type: 'bus',      line: 'Route 160', stops: 12, time: '40 min', fare: '5 EGP', status: 'Inactive' },
  { id: 5, name: 'Nasr City → Mohandessin', type: 'microbus', line: 'MC 901', stops: 8, time: '32 min', fare: '4 EGP', status: 'Active' },
]

const MOCK_STOPS = [
  { id: 1, name: 'Dokki Station',   line: 'Metro Line 2', type: 'metro',    lat: 30.0376, lng: 31.2132 },
  { id: 2, name: 'Tahrir Square',   line: 'Metro Line 1 / 2', type: 'metro', lat: 30.0444, lng: 31.2357 },
  { id: 3, name: 'Nasr City Hub',   line: 'Bus 80 / 360', type: 'bus',      lat: 30.0651, lng: 31.3310 },
  { id: 4, name: 'Heliopolis Sq.', line: 'Bus & Microbus', type: 'bus',     lat: 30.0890, lng: 31.3222 },
  { id: 5, name: 'Maadi Metro',     line: 'Metro Line 1',  type: 'metro',   lat: 29.9594, lng: 31.2570 },
]

const dashboardStats = [
  { label: 'Total Users',    value: '1,234', change: '+12%', icon: faUsers,       positive: true },
  { label: 'Active Routes',  value: '456',   change: '+8%',  icon: faRoad,        positive: true },
  { label: 'Saved Places',   value: '2,890', change: '+15%', icon: faMapMarkerAlt, positive: true },
  { label: 'Daily Searches', value: '12.5K', change: '+23%', icon: faChartBar,    positive: true },
]

const typeIcon = { metro: faSubway, bus: faBus, microbus: faShuttleVan }
const typeBadge = { metro: 'primary', bus: 'success', microbus: 'warning' }

function AdminDashboard() {
  const { sidebarOpen } = useOutletContext()
  const [activeTab, setActiveTab] = useState('overview')
  const [users, setUsers] = useState(MOCK_USERS)
  const [routes, setRoutes] = useState(MOCK_ROUTES)
  const [stops, setStops] = useState(MOCK_STOPS)
  const [faresSaved, setFaresSaved] = useState(false)

  const tabs = [
    { id: 'overview', label: 'Overview',  icon: faChartBar },
    { id: 'users',    label: 'Users',     icon: faUsers    },
    { id: 'routes',   label: 'Routes',    icon: faRoad     },
    { id: 'stops',    label: 'Stops',     icon: faMapMarkerAlt },
    { id: 'fares',    label: 'Fares',     icon: faMoneyBillWave },
    { id: 'settings', label: 'Settings',  icon: faCog      },
  ]

  return (
    <div className="home-layout">
      <Container fluid>
        <Row>
          <Col lg={2}>
            <Sidebar sidebarOpen={sidebarOpen} />
          </Col>

          <Col lg={sidebarOpen ? 10 : 12} className={`main-col ${sidebarOpen ? 'main-col-with-sidebar' : 'full-width'}`}>
            <div className="main-content-area">
              <Container fluid style={{ maxWidth: '1600px' }}>

                {/* Page Header */}
                <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3 animate__animated animate__fadeInDown">
                  <div>
                    <h1 className="display-6 fw-bold mb-1" style={{ color: '#1a1a2e' }}>
                      <FontAwesomeIcon icon={faShieldAlt} className="me-2 text-primary" />
                      Admin Dashboard
                    </h1>
                    <p className="text-muted mb-0 small">Manage routes, users, stops &amp; fares for MASAR Advisor</p>
                  </div>
                  <div className="d-flex gap-2">
                    <Button variant="primary" size="sm">
                      <FontAwesomeIcon icon={faPlus} className="me-1" /> Add Route
                    </Button>
                    <Button variant="outline-secondary" size="sm">Export CSV</Button>
                  </div>
                </div>

                {/* Tab bar */}
                <Card className="border-0 shadow-sm mb-4 animate__animated animate__fadeIn">
                  <Card.Body className="p-2">
                    <ButtonGroup className="flex-wrap w-100">
                      {tabs.map(tab => (
                        <Button
                          key={tab.id}
                          variant={activeTab === tab.id ? 'primary' : 'outline-secondary'}
                          onClick={() => setActiveTab(tab.id)}
                          className="admin-tab-btn"
                        >
                          <FontAwesomeIcon icon={tab.icon} className="me-2" />
                          {tab.label}
                        </Button>
                      ))}
                    </ButtonGroup>
                  </Card.Body>
                </Card>

                {/* ── OVERVIEW ── */}
                {activeTab === 'overview' && (
                  <>
                    <Row className="g-4 mb-4">
                      {dashboardStats.map((stat, i) => (
                        <Col key={i} xs={12} sm={6} lg={3}>
                          <div
                            className={`animate__animated animate__fadeInUp`}
                            style={{ animationDelay: `${i * 0.12}s` }}
                          >
                              <Card className="glass-effect border-0 h-100 stat-card">
                              <Card.Body>
                                <div className="d-flex justify-content-between align-items-center mb-3">
                                  <div className="stat-icon-wrap">
                                    <FontAwesomeIcon icon={stat.icon} />
                                  </div>
                                  <Badge bg={stat.positive ? 'success' : 'danger'}>{stat.change}</Badge>
                                </div>
                                <div className="h2 text-primary mb-1 fw-bold">{stat.value}</div>
                                <Card.Text className="text-secondary small mb-0">{stat.label}</Card.Text>
                              </Card.Body>
                            </Card>
                          </div>
                        </Col>
                      ))}
                    </Row>

                    <Row className="g-4">
                      <Col xs={12} lg={7}>
                        <Card className="glass-effect border-0 h-100 animate__animated animate__fadeInLeft animate__delay-1s">
                          <Card.Body>
                            <h5 className="mb-3 fw-bold">Recent Activity</h5>
                            <ListGroup variant="flush">
                              {[
                                { user: 'Ahmed Hassan',  action: 'Updated Bus Route 80 fares',    time: '3 min ago',  type: 'success' },
                                { user: 'Nour El-Din',   action: 'Added new stop: Heliopolis Hub', time: '18 min ago', type: 'primary' },
                                { user: 'Sara Mahmoud',  action: 'Exported monthly report',        time: '35 min ago', type: 'secondary' },
                                { user: 'Omar Khaled',   action: 'Deleted inactive route',         time: '1 hr ago',   type: 'danger' },
                              ].map((a, i) => (
                                <ListGroup.Item key={i} className="bg-transparent border-light px-0 py-3">
                                  <div className="d-flex justify-content-between align-items-start">
                                    <div className="d-flex align-items-center gap-3">
                                      <div className={`activity-dot bg-${a.type}`} />
                                      <div>
                                        <strong className="d-block small">{a.user}</strong>
                                        <span className="text-secondary" style={{ fontSize: '0.82rem' }}>{a.action}</span>
                                      </div>
                                    </div>
                                    <small className="text-muted text-nowrap">{a.time}</small>
                                  </div>
                                </ListGroup.Item>
                              ))}
                            </ListGroup>
                          </Card.Body>
                        </Card>
                      </Col>

                      <Col xs={12} lg={5}>
                        <Card className="glass-effect border-0 h-100 animate__animated animate__fadeInRight animate__delay-1s">
                          <Card.Body>
                            <h5 className="mb-3 fw-bold">System Status</h5>
                            {[
                              { name: 'API Server',    status: 'Online',   variant: 'success' },
                              { name: 'Database',      status: 'Online',   variant: 'success' },
                              { name: 'Cache Server',  status: 'Online',   variant: 'success' },
                              { name: 'Map Service',   status: 'Degraded', variant: 'warning' },
                              { name: 'Notifications', status: 'Offline',  variant: 'danger'  },
                            ].map((s, i) => (
                              <div key={i} className="d-flex justify-content-between align-items-center py-2 border-bottom">
                                <span className="small">{s.name}</span>
                                <Badge bg={s.variant} className="d-flex align-items-center gap-1">
                                  <span>●</span> {s.status}
                                </Badge>
                              </div>
                            ))}
                          </Card.Body>
                        </Card>
                      </Col>
                    </Row>
                  </>
                )}

                {/* ── USERS ── */}
                {activeTab === 'users' && (
                  <Card className="glass-effect border-0">
                    <Card.Body>
                      <div className="d-flex justify-content-between align-items-center mb-3">
                        <h5 className="fw-bold mb-0">User Management</h5>
                        <Button variant="primary" size="sm">
                          <FontAwesomeIcon icon={faPlus} className="me-1" /> Add User
                        </Button>
                      </div>
                      <div className="table-responsive">
                        <Table hover className="admin-table">
                          <thead>
                            <tr>
                              <th>#</th>
                              <th>Name</th>
                              <th>Email</th>
                              <th>Role</th>
                              <th>Status</th>
                              <th>Joined</th>
                              <th>Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {users.map(u => (
                              <tr key={u.id}>
                                <td>{u.id}</td>
                                <td><strong>{u.name}</strong></td>
                                <td className="text-muted">{u.email}</td>
                                <td>
                                  <Badge bg={u.role === 'Admin' ? 'primary' : u.role === 'Editor' ? 'info' : 'secondary'}>
                                    {u.role}
                                  </Badge>
                                </td>
                                <td>
                                  <span className={`status-dot status-dot--${u.status === 'Active' ? 'active' : 'inactive'}`}>
                                    <FontAwesomeIcon icon={u.status === 'Active' ? faCheckCircle : faTimesCircle} className="me-1" />
                                    {u.status}
                                  </span>
                                </td>
                                <td className="text-muted small">{u.joined}</td>
                                <td>
                                  <div className="d-flex gap-2">
                                    <Button variant="outline-primary" size="sm">
                                      <FontAwesomeIcon icon={faEdit} />
                                    </Button>
                                    <Button variant="outline-danger" size="sm"
                                      onClick={() => setUsers(users.filter(x => x.id !== u.id))}>
                                      <FontAwesomeIcon icon={faTrash} />
                                    </Button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </Table>
                      </div>
                    </Card.Body>
                  </Card>
                )}

                {/* ── ROUTES ── */}
                {activeTab === 'routes' && (
                  <Card className="glass-effect border-0">
                    <Card.Body>
                      <div className="d-flex justify-content-between align-items-center mb-3">
                        <h5 className="fw-bold mb-0">Route Management</h5>
                        <Button variant="primary" size="sm">
                          <FontAwesomeIcon icon={faPlus} className="me-1" /> Add Route
                        </Button>
                      </div>
                      <div className="table-responsive">
                        <Table hover className="admin-table">
                          <thead>
                            <tr>
                              <th>#</th>
                              <th>Route Name</th>
                              <th>Type</th>
                              <th>Line</th>
                              <th>Stops</th>
                              <th>Est. Time</th>
                              <th>Fare</th>
                              <th>Status</th>
                              <th>Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {routes.map(r => (
                              <tr key={r.id}>
                                <td>{r.id}</td>
                                <td><strong>{r.name}</strong></td>
                                <td>
                                  <Badge bg={typeBadge[r.type]}>
                                    <FontAwesomeIcon icon={typeIcon[r.type]} className="me-1" />
                                    {r.type}
                                  </Badge>
                                </td>
                                <td className="text-muted small">{r.line}</td>
                                <td>{r.stops}</td>
                                <td>{r.time}</td>
                                <td className="fw-semibold">{r.fare}</td>
                                <td>
                                  <Badge bg={r.status === 'Active' ? 'success' : 'secondary'}>{r.status}</Badge>
                                </td>
                                <td>
                                  <div className="d-flex gap-2">
                                    <Button variant="outline-primary" size="sm">
                                      <FontAwesomeIcon icon={faEdit} />
                                    </Button>
                                    <Button variant="outline-danger" size="sm"
                                      onClick={() => setRoutes(routes.filter(x => x.id !== r.id))}>
                                      <FontAwesomeIcon icon={faTrash} />
                                    </Button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </Table>
                      </div>
                    </Card.Body>
                  </Card>
                )}

                {/* ── STOPS ── */}
                {activeTab === 'stops' && (
                  <Card className="glass-effect border-0">
                    <Card.Body>
                      <div className="d-flex justify-content-between align-items-center mb-3">
                        <h5 className="fw-bold mb-0">Stop Management</h5>
                        <Button variant="primary" size="sm">
                          <FontAwesomeIcon icon={faPlus} className="me-1" /> Add Stop
                        </Button>
                      </div>
                      <div className="table-responsive">
                        <Table hover className="admin-table">
                          <thead>
                            <tr>
                              <th>#</th>
                              <th>Stop Name</th>
                              <th>Line(s)</th>
                              <th>Type</th>
                              <th>Latitude</th>
                              <th>Longitude</th>
                              <th>Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {stops.map(s => (
                              <tr key={s.id}>
                                <td>{s.id}</td>
                                <td><strong>{s.name}</strong></td>
                                <td className="text-muted small">{s.line}</td>
                                <td>
                                  <Badge bg={typeBadge[s.type]}>
                                    <FontAwesomeIcon icon={typeIcon[s.type]} className="me-1" />
                                    {s.type}
                                  </Badge>
                                </td>
                                <td className="text-muted small font-monospace">{s.lat}</td>
                                <td className="text-muted small font-monospace">{s.lng}</td>
                                <td>
                                  <div className="d-flex gap-2">
                                    <Button variant="outline-primary" size="sm">
                                      <FontAwesomeIcon icon={faEdit} />
                                    </Button>
                                    <Button variant="outline-danger" size="sm"
                                      onClick={() => setStops(stops.filter(x => x.id !== s.id))}>
                                      <FontAwesomeIcon icon={faTrash} />
                                    </Button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </Table>
                      </div>
                    </Card.Body>
                  </Card>
                )}

                {/* ── FARES ── */}
                {activeTab === 'fares' && (
                  <Row className="g-4">
                    {[
                      { type: 'Metro', icon: faSubway,     color: '#1C74E9', fields: [{ label: '1–9 Stops (Zone 1)',  name: 'metro_z1', value: '7' }, { label: '10–16 Stops (Zone 2)', name: 'metro_z2', value: '10' }, { label: '17+ Stops (Zone 3)',   name: 'metro_z3', value: '15' }] },
                      { type: 'Bus',   icon: faBus,        color: '#3C9C5C', fields: [{ label: 'Short Route (< 10 stops)', name: 'bus_short', value: '5' }, { label: 'Medium Route (10–20)',  name: 'bus_mid',   value: '6' }, { label: 'Long Route (20+)',       name: 'bus_long',  value: '8' }] },
                      { type: 'Microbus', icon: faShuttleVan, color: '#C37507', fields: [{ label: 'Standard Fare', name: 'mb_std', value: '4' }, { label: 'Peak Hour Fare', name: 'mb_peak', value: '5' }, { label: 'Air-conditioned', name: 'mb_ac', value: '8' }] },
                    ].map((transport) => (
                      <Col key={transport.type} xs={12} md={4}>
                        <Card className="glass-effect border-0 h-100">
                          <Card.Body>
                            <div className="d-flex align-items-center gap-2 mb-3">
                              <div className="fare-icon" style={{ background: `${transport.color}18`, color: transport.color }}>
                                <FontAwesomeIcon icon={transport.icon} />
                              </div>
                              <h6 className="fw-bold mb-0">{transport.type} Fares (EGP)</h6>
                            </div>
                            {transport.fields.map(field => (
                              <Form.Group key={field.name} className="mb-3">
                                <Form.Label className="small text-muted mb-1">{field.label}</Form.Label>
                                <Form.Control
                                  type="number"
                                  defaultValue={field.value}
                                  min="0"
                                  className="fare-input"
                                />
                              </Form.Group>
                            ))}
                            <Button
                              variant="primary"
                              size="sm"
                              className="w-100"
                              onClick={() => { setFaresSaved(true); setTimeout(() => setFaresSaved(false), 2000) }}
                            >
                              <FontAwesomeIcon icon={faSave} className="me-1" />
                              {faresSaved ? 'Saved ✓' : `Save ${transport.type} Fares`}
                            </Button>
                          </Card.Body>
                        </Card>
                      </Col>
                    ))}
                  </Row>
                )}

                {/* ── SETTINGS ── */}
                {activeTab === 'settings' && (
                  <Row className="g-4">
                    <Col xs={12} md={6}>
                      <Card className="glass-effect border-0">
                        <Card.Body>
                          <h5 className="fw-bold mb-4">System Configuration</h5>
                          <Form>
                            <Form.Group className="mb-3">
                              <Form.Label className="fw-semibold small">API Base URL</Form.Label>
                              <Form.Control type="url" defaultValue="http://localhost:5000/api" />
                            </Form.Group>
                            <Form.Group className="mb-3">
                              <Form.Label className="fw-semibold small">Data Refresh Rate (minutes)</Form.Label>
                              <Form.Control type="number" defaultValue="5" min="1" max="60" />
                              <Form.Text className="text-muted">How often route data is refreshed from the backend</Form.Text>
                            </Form.Group>
                            <Form.Group className="mb-3">
                              <Form.Label className="fw-semibold small">Max Routes Per Search</Form.Label>
                              <Form.Control type="number" defaultValue="5" min="1" max="10" />
                            </Form.Group>
                            <Form.Group className="mb-4">
                              <Form.Label className="fw-semibold small">Default City</Form.Label>
                              <Form.Select defaultValue="cairo">
                                <option value="cairo">Cairo (القاهرة)</option>
                                <option value="giza">Giza (الجيزة)</option>
                                <option value="alexandria">Alexandria (الإسكندرية)</option>
                              </Form.Select>
                            </Form.Group>
                            <Button variant="primary">
                              <FontAwesomeIcon icon={faSave} className="me-2" />Save Settings
                            </Button>
                          </Form>
                        </Card.Body>
                      </Card>
                    </Col>

                    <Col xs={12} md={6}>
                      <Card className="glass-effect border-0 mb-4">
                        <Card.Body>
                          <h5 className="fw-bold mb-4">Feature Flags</h5>
                          {[
                            { label: 'Enable Real-time Traffic',    name: 'traffic',    defaultOn: false },
                            { label: 'Enable Microbus Routes',      name: 'microbus',   defaultOn: true  },
                            { label: 'Enable Bus Routes',           name: 'bus',        defaultOn: true  },
                            { label: 'Enable Voice Directions',     name: 'voice',      defaultOn: false },
                            { label: 'Enable Offline Mode',         name: 'offline',    defaultOn: false },
                          ].map(flag => (
                            <Form.Check
                              key={flag.name}
                              type="switch"
                              id={`flag-${flag.name}`}
                              label={flag.label}
                              defaultChecked={flag.defaultOn}
                              className="mb-3"
                            />
                          ))}
                          <Button variant="primary" className="mt-2">
                            <FontAwesomeIcon icon={faSave} className="me-2" />Save Flags
                          </Button>
                        </Card.Body>
                      </Card>

                      <Card className="glass-effect border-0" style={{ borderLeft: '4px solid #E31C1C !important' }}>
                        <Card.Body>
                          <h6 className="fw-bold text-danger mb-3">
                            <FontAwesomeIcon icon={faExclamationTriangle} className="me-2" />
                            Danger Zone
                          </h6>
                          <p className="small text-muted mb-3">These actions are irreversible. Proceed with caution.</p>
                          <Button variant="outline-danger" size="sm" className="me-2">Clear Cache</Button>
                          <Button variant="outline-danger" size="sm">Reset All Routes</Button>
                        </Card.Body>
                      </Card>
                    </Col>
                  </Row>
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
