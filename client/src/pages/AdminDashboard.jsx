import { useState, useEffect } from 'react'
import { Container, Row, Col, Card, Button, ButtonGroup, Badge, ListGroup, Form, Table, Spinner, Modal } from 'react-bootstrap'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faUsers, faMapMarkerAlt, faChartBar, faCog,
  faSubway, faBus, faShuttleVan,
  faMoneyBillWave, faCheckCircle,
  faTimesCircle, faExclamationTriangle, faShieldAlt, faSave, faSignOutAlt,
  faEdit, faTrash, faArrowTrendUp, faDatabase, faServer, faWifi
} from '@fortawesome/free-solid-svg-icons'
import { useOutletContext, useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import api from '../api'
import { useAuth } from '../context/AuthContext'
import './AdminDashboard.css'

function AdminDashboard() {
  const { sidebarOpen } = useOutletContext()
  const { logout } = useAuth()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('overview')

  // Real data from API
  const [stats, setStats] = useState(null)
  const [users, setUsers] = useState([])
  const [loadingStats, setLoadingStats] = useState(true)
  const [loadingUsers, setLoadingUsers] = useState(false)
  const [activity, setActivity] = useState([])
  const [loadingActivity, setLoadingActivity] = useState(false)
  const [apiError, setApiError] = useState('')

  // Edit User modal
  const [showEditUser, setShowEditUser] = useState(false)
  const [editUser, setEditUser] = useState(null)
  const [savingUser, setSavingUser] = useState(false)

  // Fares UI (local only)
  const [faresSaved, setFaresSaved] = useState(false)

  // ── Fetch functions ──────────────────────────
  const fetchStats = async () => {
    setLoadingStats(true)
    try {
      const res = await api.get('/admin/stats')
      setStats(res.data)
    } catch (err) {
      setApiError(err.response?.data?.error || 'Failed to load stats')
    } finally {
      setLoadingStats(false)
    }
  }

  const fetchUsers = async () => {
    setLoadingUsers(true)
    try {
      const res = await api.get('/admin/users')
      setUsers(res.data)
    } catch (err) {
      setApiError(err.response?.data?.error || 'Failed to load users')
    } finally {
      setLoadingUsers(false)
    }
  }

  const fetchActivity = async () => {
    setLoadingActivity(true)
    try {
      const res = await api.get('/admin/activity')
      setActivity(res.data)
    } catch (err) {
      setApiError(err.response?.data?.error || 'Failed to load activity')
    } finally {
      setLoadingActivity(false)
    }
  }

  useEffect(() => { fetchStats(); fetchActivity() }, [])
  useEffect(() => { if (activeTab === 'users') fetchUsers() }, [activeTab])

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Delete this user? This cannot be undone.')) return
    try {
      await api.delete(`/admin/users/${id}`)
      setUsers(prev => prev.filter(u => u.id !== id))
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to delete user')
    }
  }

  const handleSaveEditUser = async (e) => {
    e.preventDefault()
    setSavingUser(true)
    try {
      const res = await api.put(`/admin/users/${editUser.id}`, {
        name: editUser.name,
        email: editUser.email,
        role: editUser.role,
      })
      setUsers(prev => prev.map(u => u.id === editUser.id ? res.data : u))
      setShowEditUser(false)
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to update user')
    } finally {
      setSavingUser(false)
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/admin-login')
  }

  // ── Stat cards from real API ─────────────────
  const statCards = stats ? [
    { label: 'Total Users',    value: stats.totalUsers,       icon: faUsers,        color: '#1C74E9', bg: 'rgba(28,116,233,0.1)' },
    { label: 'Saved Places',   value: stats.totalSavedPlaces, icon: faMapMarkerAlt, color: '#E9621C', bg: 'rgba(233,98,28,0.1)'  },
    { label: 'Total Searches', value: stats.totalSearches,    icon: faChartBar,     color: '#3C9C5C', bg: 'rgba(60,156,92,0.1)'  },
    { label: 'Active Today',   value: stats.totalUsers,       icon: faArrowTrendUp, color: '#9C3C9C', bg: 'rgba(156,60,156,0.1)' },
  ] : []

  const tabs = [
    { id: 'overview', label: 'Overview',  icon: faChartBar },
    { id: 'users',    label: 'Users',     icon: faUsers    },
    { id: 'fares',    label: 'Fares',     icon: faMoneyBillWave },
    { id: 'settings', label: 'Settings',  icon: faCog      },
  ]

  const formatActivity = (item) => {
    const typeMap = {
      search:       { label: `Searched: ${item.detail}`, color: 'primary' },
      saved_place:  { label: `Saved place: ${item.detail}`, color: 'success' },
      registration: { label: item.detail, color: 'secondary' },
    }
    return typeMap[item.type] || { label: item.detail, color: 'secondary' }
  }

  const formatTimeAgo = (timestamp) => {
    if (!timestamp) return ''
    const diff = Math.floor((Date.now() - new Date(timestamp)) / 1000)
    if (diff < 60) return `${diff}s ago`
    if (diff < 3600) return `${Math.floor(diff / 60)} min ago`
    if (diff < 86400) return `${Math.floor(diff / 3600)} hr ago`
    return `${Math.floor(diff / 86400)} day${Math.floor(diff / 86400) > 1 ? 's' : ''} ago`
  }

  const systemStatus = [
    { name: 'API Server',    status: 'Online',   variant: 'success', icon: faServer   },
    { name: 'Database',      status: 'Online',   variant: 'success', icon: faDatabase },
    { name: 'Map Service',   status: 'Degraded', variant: 'warning', icon: faWifi     },
    { name: 'Notifications', status: 'Offline',  variant: 'danger',  icon: faWifi     },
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

                {/* ── Page Header ── */}
                <div className="admin-header animate__animated animate__fadeInDown">
                  <div>
                    <h1 className="admin-header__title">
                      <span className="admin-header__icon-wrap">
                        <FontAwesomeIcon icon={faShieldAlt} />
                      </span>
                      Admin Dashboard
                    </h1>
                    <p className="admin-header__sub">Manage users, fares &amp; system for MASAR Advisor</p>
                  </div>
                  <Button variant="outline-danger" size="sm" onClick={handleLogout} className="admin-logout-btn">
                    <FontAwesomeIcon icon={faSignOutAlt} className="me-2" />Logout
                  </Button>
                </div>

                {/* ── Tab bar ── */}
                <div className="admin-tabs-wrap animate__animated animate__fadeIn">
                  {tabs.map(tab => (
                    <button
                      key={tab.id}
                      className={`admin-tab-pill ${activeTab === tab.id ? 'active' : ''}`}
                      onClick={() => setActiveTab(tab.id)}
                    >
                      <FontAwesomeIcon icon={tab.icon} className="me-2" />
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* ── OVERVIEW ── */}
                {activeTab === 'overview' && (
                  <>
                    {apiError && <div className="alert alert-danger mb-3">{apiError}</div>}

                    {/* Stat Cards */}
                    <Row className="g-4 mb-4">
                      {loadingStats ? (
                        <Col className="text-center py-4"><Spinner animation="border" variant="primary" /></Col>
                      ) : statCards.map((stat, i) => (
                        <Col key={i} xs={12} sm={6} xl={3}>
                          <div className="animate__animated animate__fadeInUp" style={{ animationDelay: `${i * 0.1}s` }}>
                            <div className="admin-stat-card">
                              <div className="admin-stat-card__icon" style={{ background: stat.bg, color: stat.color }}>
                                <FontAwesomeIcon icon={stat.icon} />
                              </div>
                              <div className="admin-stat-card__body">
                                <div className="admin-stat-card__value" style={{ color: stat.color }}>{stat.value ?? '—'}</div>
                                <div className="admin-stat-card__label">{stat.label}</div>
                              </div>
                              <div className="admin-stat-card__glow" style={{ background: stat.bg }} />
                            </div>
                          </div>
                        </Col>
                      ))}
                    </Row>

                    <Row className="g-4">
                      {/* Recent Activity */}
                      <Col xs={12} lg={7}>
                        <div className="admin-card animate__animated animate__fadeInLeft animate__delay-1s">
                          <div className="admin-card__head">
                            <h5 className="admin-card__title">Recent Activity</h5>
                            <Badge bg="primary" pill>{activity.length} events</Badge>
                          </div>
                          <div className="admin-activity-list">
                            {loadingActivity ? (
                              <div className="text-center py-3"><Spinner animation="border" size="sm" variant="primary" /></div>
                            ) : activity.length === 0 ? (
                              <p className="text-muted small text-center py-3">No activity yet.</p>
                            ) : activity.map((a, i) => {
                              const { label, color } = formatActivity(a)
                              return (
                                <div key={i} className="admin-activity-row">
                                  <div className={`admin-activity-dot bg-${color}`} />
                                  <div className="admin-activity-info">
                                    <strong>{a.user_name || 'Unknown'}</strong>
                                    <span>{label}</span>
                                  </div>
                                  <small className="admin-activity-time">{formatTimeAgo(a.created_at)}</small>
                                </div>
                              )
                            })}
                          </div>
                        </div>
                      </Col>

                      {/* System Status */}
                      <Col xs={12} lg={5}>
                        <div className="admin-card animate__animated animate__fadeInRight animate__delay-1s">
                          <div className="admin-card__head">
                            <h5 className="admin-card__title">System Status</h5>
                          </div>
                          <div className="admin-status-list">
                            {systemStatus.map((s, i) => (
                              <div key={i} className="admin-status-row">
                                <div className="admin-status-icon">
                                  <FontAwesomeIcon icon={s.icon} />
                                </div>
                                <span className="admin-status-name">{s.name}</span>
                                <Badge bg={s.variant} className="admin-status-badge">
                                  <span className="status-dot-sym">●</span> {s.status}
                                </Badge>
                              </div>
                            ))}
                          </div>
                        </div>
                      </Col>
                    </Row>
                  </>
                )}

                {/* ── USERS ── */}
                {activeTab === 'users' && (
                  <div className="admin-card animate__animated animate__fadeIn">
                    <div className="admin-card__head mb-3">
                      <h5 className="admin-card__title">User Management</h5>
                      <Badge bg="secondary" pill>{users.length} users</Badge>
                    </div>
                    {loadingUsers ? (
                      <div className="text-center py-4"><Spinner animation="border" variant="primary" /></div>
                    ) : (
                      <div className="table-responsive">
                        <Table hover className="admin-table">
                          <thead>
                            <tr>
                              <th>#</th>
                              <th>Name</th>
                              <th>Email</th>
                              <th>Role</th>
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
                                  <Badge bg={u.role === 'admin' ? 'primary' : 'secondary'}>
                                    {u.role}
                                  </Badge>
                                </td>
                                <td className="text-muted small">
                                  {u.created_at ? new Date(u.created_at).toLocaleDateString() : '—'}
                                </td>
                                <td>
                                  <div className="d-flex gap-1">
                                    <Button
                                      variant="outline-primary"
                                      size="sm"
                                      title="Edit user"
                                      onClick={() => { setEditUser({ ...u }); setShowEditUser(true) }}
                                    >
                                      <FontAwesomeIcon icon={faEdit} />
                                    </Button>
                                    <Button
                                      variant="outline-danger"
                                      size="sm"
                                      title="Delete user"
                                      onClick={() => handleDeleteUser(u.id)}
                                    >
                                      <FontAwesomeIcon icon={faTrash} />
                                    </Button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                            {users.length === 0 && (
                              <tr><td colSpan={6} className="text-center text-muted">No users found</td></tr>
                            )}
                          </tbody>
                        </Table>
                      </div>
                    )}
                  </div>
                )}

                {/* ── FARES ── */}
                {activeTab === 'fares' && (
                  <Row className="g-4">
                    {[
                      { type: 'Metro', icon: faSubway, color: '#1C74E9', fields: [{ label: '1–9 Stops (Zone 1)', name: 'metro_z1', value: '7' }, { label: '10–16 Stops (Zone 2)', name: 'metro_z2', value: '10' }, { label: '17+ Stops (Zone 3)', name: 'metro_z3', value: '15' }] },
                      { type: 'Bus', icon: faBus, color: '#3C9C5C', fields: [{ label: 'Short Route (< 10 stops)', name: 'bus_short', value: '5' }, { label: 'Medium Route (10–20)', name: 'bus_mid', value: '6' }, { label: 'Long Route (20+)', name: 'bus_long', value: '8' }] },
                      { type: 'Microbus', icon: faShuttleVan, color: '#C37507', fields: [{ label: 'Standard Fare', name: 'mb_std', value: '4' }, { label: 'Peak Hour Fare', name: 'mb_peak', value: '5' }, { label: 'Air-conditioned', name: 'mb_ac', value: '8' }] },
                    ].map((transport) => (
                      <Col key={transport.type} xs={12} md={4}>
                        <div className="admin-card h-100">
                          <div className="admin-card__head mb-3">
                            <div className="d-flex align-items-center gap-2">
                              <div className="fare-icon" style={{ background: `${transport.color}18`, color: transport.color }}>
                                <FontAwesomeIcon icon={transport.icon} />
                              </div>
                              <h6 className="fw-bold mb-0">{transport.type} Fares (EGP)</h6>
                            </div>
                          </div>
                          {transport.fields.map(field => (
                            <Form.Group key={field.name} className="mb-3">
                              <Form.Label className="small text-muted mb-1">{field.label}</Form.Label>
                              <Form.Control type="number" defaultValue={field.value} min="0" className="fare-input" />
                            </Form.Group>
                          ))}
                          <Button
                            variant="primary"
                            size="sm"
                            className="w-100 mt-1"
                            style={{ background: transport.color, borderColor: transport.color }}
                            onClick={() => { setFaresSaved(true); setTimeout(() => setFaresSaved(false), 2000) }}
                          >
                            <FontAwesomeIcon icon={faSave} className="me-1" />
                            {faresSaved ? 'Saved ✓' : `Save ${transport.type} Fares`}
                          </Button>
                        </div>
                      </Col>
                    ))}
                  </Row>
                )}

                {/* ── SETTINGS ── */}
                {activeTab === 'settings' && (
                  <Row className="g-4">
                    <Col xs={12} md={6}>
                      <div className="admin-card">
                        <h5 className="admin-card__title mb-4">System Configuration</h5>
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
                      </div>
                    </Col>

                    <Col xs={12} md={6}>
                      <div className="admin-card mb-4">
                        <h5 className="admin-card__title mb-4">Feature Flags</h5>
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
                      </div>

                      <div className="admin-card admin-danger-zone">
                        <h6 className="fw-bold text-danger mb-2">
                          <FontAwesomeIcon icon={faExclamationTriangle} className="me-2" />
                          Danger Zone
                        </h6>
                        <p className="small text-muted mb-3">These actions are irreversible. Proceed with caution.</p>
                        <Button variant="outline-danger" size="sm" className="me-2">Clear Cache</Button>
                        <Button variant="outline-danger" size="sm">Reset All Data</Button>
                      </div>
                    </Col>
                  </Row>
                )}

              </Container>
            </div>
          </Col>
        </Row>
      </Container>

      {/* ── Edit User Modal ── */}
      <Modal show={showEditUser} onHide={() => setShowEditUser(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title><FontAwesomeIcon icon={faEdit} className="me-2" />Edit User</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {editUser && (
            <Form onSubmit={handleSaveEditUser}>
              <Form.Group className="mb-3">
                <Form.Label>Name</Form.Label>
                <Form.Control
                  type="text"
                  value={editUser.name || ''}
                  onChange={e => setEditUser(u => ({ ...u, name: e.target.value }))}
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Email</Form.Label>
                <Form.Control
                  type="email"
                  value={editUser.email || ''}
                  onChange={e => setEditUser(u => ({ ...u, email: e.target.value }))}
                  required
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Role</Form.Label>
                <Form.Select
                  value={editUser.role || 'user'}
                  onChange={e => setEditUser(u => ({ ...u, role: e.target.value }))}
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </Form.Select>
              </Form.Group>
              <div className="d-flex justify-content-end gap-2">
                <Button variant="secondary" onClick={() => setShowEditUser(false)}>Cancel</Button>
                <Button variant="primary" type="submit" disabled={savingUser}>
                  {savingUser ? <><Spinner size="sm" className="me-2" />Saving…</> : 'Save Changes'}
                </Button>
              </div>
            </Form>
          )}
        </Modal.Body>
      </Modal>
    </div>
  )
}

export default AdminDashboard
