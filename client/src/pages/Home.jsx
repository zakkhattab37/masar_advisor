import { useState, useRef, useEffect, useCallback } from 'react'
import { Container, Row, Col, Form, Button, Card, Badge, Alert, Modal } from 'react-bootstrap'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faSubway, faMapMarkerAlt, faBullseye, faSearch,
  faMap, faMobileAlt, faBus, faShuttleVan, faSyncAlt, faArrowRight,
  faChartBar, faCheck, faMoneyBillWave, faCog, faHeart,
  faCrosshairs, faSpinner, faExchangeAlt, faInfoCircle,
  faClock, faMoneyBill, faWalking, faRoute
} from '@fortawesome/free-solid-svg-icons'
import {
  MapContainer, TileLayer, Marker, Popup, useMap
} from 'react-leaflet'
import L from 'leaflet'
import 'leaflet-routing-machine'
import { useOutletContext } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import { useAuth } from '../context/AuthContext'
import './Home.css'

// ── Fix Leaflet default marker icons ──────────────────
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

const CAIRO_CENTER = [30.0444, 31.2357]

const TRANSPORT_MODES = [
  { icon: faSubway,     label: 'Metro',    color: '#1C74E9', bg: '#e8f1fd' },
  { icon: faBus,        label: 'Bus',      color: '#3C9C5C', bg: '#e8f5ee' },
  { icon: faShuttleVan, label: 'Microbus', color: '#C37507', bg: '#fdf3e3' },
]

const INSIGHTS = [
  { label: 'Metro Efficiency', value: 'High',     color: '#3C9C5C' },
  { label: 'Average Bus Fare', value: '8.50 EGP', color: '#1C74E9' },
  { label: 'Peak Hours',       value: '8–10 AM',  color: '#E31C1C' },
  { label: 'Active Routes',    value: '456',      color: '#C37507' },
]

// ── Nominatim geocoding ────────────────────────────────
async function geocodeAddress(address) {
  const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(address)}&countrycodes=eg&format=json&limit=1`
  const res  = await fetch(url, { headers: { 'Accept-Language': 'en' } })
  const data = await res.json()
  if (!data.length) throw new Error(`Could not find "${address}". Try a more specific address.`)
  return { lat: parseFloat(data[0].lat), lon: parseFloat(data[0].lon), display_name: data[0].display_name }
}

// Nominatim reverse geocoding
async function reverseGeocode(lat, lon) {
  const url  = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`
  const res  = await fetch(url, { headers: { 'Accept-Language': 'en' } })
  const data = await res.json()
  return data.display_name || `${lat.toFixed(5)}, ${lon.toFixed(5)}`
}

// ── GPS helper: works cross-browser / cross-profile ──
function getPosition(options = {}) {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by this browser.'))
      return
    }
    // Fallback: if permission denied, show clear message
    navigator.geolocation.getCurrentPosition(resolve, (err) => {
      if (err.code === err.PERMISSION_DENIED) {
        reject(new Error('Location access denied. Please allow location in your browser settings.'))
      } else if (err.code === err.POSITION_UNAVAILABLE) {
        reject(new Error('Location unavailable. Check your device GPS.'))
      } else {
        reject(new Error('Location request timed out. Please try again.'))
      }
    }, { enableHighAccuracy: true, timeout: 10000, maximumAge: 0, ...options })
  })
}

// ── Custom blue user-location marker ──────────────────
const userIcon = L.divIcon({
  className: '',
  html: `<div style="
    width:16px;height:16px;border-radius:50%;
    background:#1C74E9;border:3px solid white;
    box-shadow:0 0 8px rgba(28,116,233,0.7);">
  </div>`,
  iconSize:   [16, 16],
  iconAnchor: [8, 8],
})

// ── RoutingController: manages Leaflet Routing Machine ──
// Must be a child of <MapContainer>
function RoutingController({ fromCoord, toCoord, onRouteFound }) {
  const map        = useMap()
  const routingRef = useRef(null)

  useEffect(() => {
    if (!fromCoord || !toCoord) return

    // Remove previous routing control
    if (routingRef.current) {
      routingRef.current.remove()
      routingRef.current = null
    }

    const control = L.Routing.control({
      waypoints: [
        L.latLng(fromCoord[0], fromCoord[1]),
        L.latLng(toCoord[0],   toCoord[1]),
      ],
      router: L.Routing.osrmv1({
        serviceUrl: 'https://router.project-osrm.org/route/v1',
        profile:    'driving',
      }),
      lineOptions: {
        styles: [{ color: '#1C74E9', weight: 5, opacity: 0.85 }],
        extendToWaypoints: true,
        missingRouteTolerance: 0,
      },
      show:           false,   // hide the default turn-by-turn panel
      addWaypoints:   false,
      fitSelectedRoutes: true,
      showAlternatives: false,
      createMarker:   () => null, // we draw our own markers
    })

    control.on('routesfound', (e) => {
      const route = e.routes[0]
      const steps = route.instructions?.map(inst => ({
        instructions: inst.text,
        duration:     { text: `${Math.round(inst.time / 60)} min` },
      })) || []
      const distKm  = (route.summary.totalDistance / 1000).toFixed(1)
      const durMin  = Math.round(route.summary.totalTime / 60)
      onRouteFound({ duration: `${durMin} min`, distance: `${distKm} km`, steps })
    })

    control.addTo(map)
    routingRef.current = control

    return () => {
      if (routingRef.current) {
        routingRef.current.remove()
        routingRef.current = null
      }
    }
  }, [fromCoord, toCoord])

  return null
}

// ── MapCenterSetter: re-centers map when center changes ──
function MapCenterSetter({ center, zoom }) {
  const map = useMap()
  useEffect(() => {
    if (center) map.setView(center, zoom || map.getZoom(), { animate: true })
  }, [center, zoom])
  return null
}

// ════════════════════════════════════════════════════════
//  Home page
// ════════════════════════════════════════════════════════
function Home() {
  const { sidebarOpen } = useOutletContext()
  const { user } = useAuth()

  const startRef = useRef(null)
  const destRef  = useRef(null)

  const [startLocation, setStartLocation] = useState('')
  const [destination,   setDestination]   = useState('')

  const [fromCoord,    setFromCoord]    = useState(null)   // [lat, lon]
  const [toCoord,      setToCoord]      = useState(null)
  const [userLocation, setUserLocation] = useState(null)
  const [routeInfo,    setRouteInfo]    = useState(null)

  const [mapCenter, setMapCenter] = useState(CAIRO_CENTER)
  const [mapZoom,   setMapZoom]   = useState(12)

  const [searching,  setSearching]  = useState(false)
  const [gpsLoading, setGpsLoading] = useState(false)
  const [error,      setError]      = useState('')

  const [showFareModal,  setShowFareModal]  = useState(false)
  const [fareResult,     setFareResult]     = useState(null)
  const [fareKm,         setFareKm]         = useState('')
  const [showVoiceModal, setShowVoiceModal] = useState(false)
  const [voiceStep,      setVoiceStep]      = useState(0)

  // ── GPS using navigator.geolocation ──────────────────
  const handleGPS = async () => {
    setGpsLoading(true)
    setError('')
    try {
      const pos = await getPosition()
      const { latitude, longitude } = pos.coords
      setUserLocation([latitude, longitude])
      setMapCenter([latitude, longitude])
      setMapZoom(16)
      try {
        const address = await reverseGeocode(latitude, longitude)
        setStartLocation(address)
        if (startRef.current) startRef.current.value = address
      } catch {
        const fallback = `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`
        setStartLocation(fallback)
        if (startRef.current) startRef.current.value = fallback
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setGpsLoading(false)
    }
  }

  // ── Route search via Nominatim geocoding ─────────────
  const handleSearch = async (e) => {
    e.preventDefault()
    setError('')
    const from = startRef.current?.value?.trim() || startLocation.trim()
    const to   = destRef.current?.value?.trim()  || destination.trim()
    if (!from) { setError('Please enter a starting location.'); return }
    if (!to)   { setError('Please enter a destination.'); return }
    if (from.toLowerCase() === to.toLowerCase()) { setError('Start and destination cannot be the same.'); return }

    setSearching(true)
    setFromCoord(null)
    setToCoord(null)
    setRouteInfo(null)
    try {
      const [f, t] = await Promise.all([geocodeAddress(from), geocodeAddress(to)])
      setFromCoord([f.lat, f.lon])
      setToCoord([t.lat,  t.lon])
      // Center map to midpoint while routing loads
      setMapCenter([(f.lat + t.lat) / 2, (f.lon + t.lon) / 2])
      setMapZoom(12)
    } catch (err) {
      setError(err.message)
    } finally {
      setSearching(false)
    }
  }

  const handleSwap = () => {
    setStartLocation(destination); setDestination(startLocation)
    if (startRef.current) startRef.current.value = destination
    if (destRef.current)  destRef.current.value  = startLocation
    setFromCoord(null); setToCoord(null); setRouteInfo(null); setError('')
  }

  const handleReset = () => {
    setFromCoord(null); setToCoord(null); setRouteInfo(null)
    setUserLocation(null); setMapCenter(CAIRO_CENTER); setMapZoom(12)
  }

  const handlePlanTrip = () => {
    window.open(
      `https://www.openstreetmap.org/directions?engine=osrm_car&route=${encodeURIComponent(startLocation || 'Cairo, Egypt')};${encodeURIComponent(destination || 'Nasr City, Cairo')}`,
      '_blank'
    )
  }

  const calculateFare = () => {
    const km = parseFloat(fareKm)
    if (isNaN(km) || km <= 0) return
    setFareResult({
      metro: km <= 9 ? 7 : km <= 16 ? 10 : 15,
      bus:   km <= 10 ? 5 : km <= 20 ? 6 : 8,
      micro: km <= 10 ? 4 : 5,
      km:    km.toFixed(1),
    })
  }

  const speakStep = (text) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel()
      const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = 0.9
      window.speechSynthesis.speak(u)
    }
  }

  const handleVoiceNav = () => {
    setShowVoiceModal(true); setVoiceStep(0)
    if (routeInfo?.steps?.length) speakStep(routeInfo.steps[0].instructions)
  }

  // Recent searches
  const [recentSearches, setRecentSearches] = useState(() => {
    try { return JSON.parse(localStorage.getItem('masar_recent') || '[]').slice(0, 4) } catch { return [] }
  })
  useEffect(() => {
    if (!routeInfo) return
    const entry = { from: startLocation, to: destination, duration: routeInfo.duration, distance: routeInfo.distance, ts: Date.now() }
    const updated = [entry, ...recentSearches.filter(r => r.from !== entry.from || r.to !== entry.to)].slice(0, 4)
    setRecentSearches(updated)
    localStorage.setItem('masar_recent', JSON.stringify(updated))
  }, [routeInfo])

  // ─────────────────────────────────────────────────────
  return (
    <div className="home-layout">
      <Container fluid>
        <Row>
          <Col lg={2}><Sidebar sidebarOpen={sidebarOpen} /></Col>

          <Col lg={sidebarOpen ? 10 : 12} className={`main-col ${sidebarOpen ? 'main-col-with-sidebar' : 'full-width'}`}>
            <div className="main-content-area">

              {/* Hero */}
              <div className="hero-section-home animate__animated animate__fadeIn">
                <h1 className="hero-title animate__animated animate__fadeInDown">
                  {user
                    ? <><span style={{ color: 'rgb(15,158,154)' }}>Hi {user.name || user.email}</span>, get your Way to Move</>
                    : "Cairo's Smarter Way to Move"}
                </h1>
                <p className="hero-subtitle animate__animated animate__fadeInUp animate__delay-1s">
                  {user
                    ? "Welcome back! Search your next route across Cairo's public transport network."
                    : "Move smarter across Egypt's busiest city — no taxis, no ride-hailing, only real public transport."}
                </p>
              </div>

              {error && (
                <Alert variant="danger" className="mx-4 mb-3 d-flex align-items-center gap-2 animate__animated animate__headShake"
                  onClose={() => setError('')} dismissible>
                  <FontAwesomeIcon icon={faInfoCircle} /> {error}
                </Alert>
              )}

              <Row className="mt-4 g-4">

                {/* ── Left column: Search + Map ── */}
                <Col lg={8}>

                  {/* Search card */}
                  <Card className="search-card border-0 shadow-sm animate__animated animate__fadeInLeft">
                    <Card.Body>
                      <div className="search-header">
                        <span className="search-icon"><FontAwesomeIcon icon={faBullseye} /></span>
                        <span className="search-title">Find Your Route</span>
                        <button className="gps-btn ms-auto" onClick={handleGPS}
                          disabled={gpsLoading} title="Use my current location">
                          {gpsLoading
                            ? <FontAwesomeIcon icon={faSpinner} spin />
                            : <FontAwesomeIcon icon={faCrosshairs} />}
                          &nbsp;GPS
                        </button>
                      </div>

                      <Form onSubmit={handleSearch} className="mt-4">
                        {/* Start */}
                        <Form.Group className="mb-3">
                          <div className="input-with-icon position-relative">
                            <span className="input-icon" style={{ color: '#1C74E9' }}><FontAwesomeIcon icon={faBullseye} /></span>
                            <input ref={startRef} type="text" className="form-control location-input"
                              placeholder="Starting point (e.g. Dokki Station)"
                              value={startLocation}
                              onChange={e => setStartLocation(e.target.value)} autoComplete="off" />
                          </div>
                        </Form.Group>

                        {/* Swap */}
                        <div className="text-center mb-3">
                          <button type="button" className="swap-inline-btn" onClick={handleSwap} title="Swap">
                            <FontAwesomeIcon icon={faExchangeAlt} />
                          </button>
                        </div>

                        {/* Destination */}
                        <Form.Group className="mb-4">
                          <div className="input-with-icon position-relative">
                            <span className="input-icon" style={{ color: '#E31C1C' }}><FontAwesomeIcon icon={faMapMarkerAlt} /></span>
                            <input ref={destRef} type="text" className="form-control location-input"
                              placeholder="Destination (e.g. Nasr City, Cairo)"
                              value={destination}
                              onChange={e => setDestination(e.target.value)} autoComplete="off" />
                          </div>
                        </Form.Group>

                        <Button type="submit" className="btn-search w-100 mb-3" disabled={searching}>
                          {searching
                            ? <><FontAwesomeIcon icon={faSpinner} spin className="me-2" />Searching Routes…</>
                            : <><FontAwesomeIcon icon={faSearch} className="me-2" />Search Public Transport Routes</>}
                        </Button>

                        <div className="d-flex gap-2 mb-3 flex-wrap">
                          <Button variant="outline-primary" className="flex-fill" onClick={handlePlanTrip}>
                            <FontAwesomeIcon icon={faMap} className="me-2" />Plan on OpenStreetMap
                          </Button>
                          <Button variant="outline-secondary" className="flex-fill" onClick={handleVoiceNav}>
                            <FontAwesomeIcon icon={faMobileAlt} className="me-2" />Voice Nav
                          </Button>
                          <Button variant="outline-secondary" onClick={() => {
                            document.getElementById('home-map-section')?.scrollIntoView({ behavior: 'smooth' })
                          }}>
                            <FontAwesomeIcon icon={faRoute} className="me-2" />Route Map
                          </Button>
                        </div>

                        <div className="transport-modes">
                          {TRANSPORT_MODES.map(m => (
                            <Badge key={m.label} className="mode-badge" style={{ background: m.bg, color: m.color }}>
                              <FontAwesomeIcon icon={m.icon} className="me-1" />{m.label}
                            </Badge>
                          ))}
                        </div>
                      </Form>

                      {/* Route Result */}
                      {routeInfo && (
                        <div className="route-result animate__animated animate__fadeInUp mt-3">
                          <div className="route-result__header">
                            <FontAwesomeIcon icon={faCheck} className="text-success me-2" />Route Found
                          </div>
                          <div className="route-result__stats">
                            <div className="route-stat">
                              <FontAwesomeIcon icon={faClock} className="me-1 text-primary" />
                              <strong>{routeInfo.duration}</strong>
                            </div>
                            <div className="route-stat">
                              <FontAwesomeIcon icon={faWalking} className="me-1 text-secondary" />
                              {routeInfo.distance}
                            </div>
                          </div>
                          <div className="route-steps mt-2">
                            {routeInfo.steps?.slice(0, 6).map((step, i) => (
                              <div key={i} className="route-step">
                                <span className="route-step__num">{i + 1}</span>
                                <span className="route-step__text">{step.instructions}</span>
                                {step.duration && <span className="route-step__dur">{step.duration.text}</span>}
                              </div>
                            ))}
                            {routeInfo.steps?.length > 6 && (
                              <small className="text-muted">+{routeInfo.steps.length - 6} more steps</small>
                            )}
                          </div>
                        </div>
                      )}
                    </Card.Body>
                  </Card>

                  {/* Map card */}
                  <Card id="home-map-section" className="mt-4 border-0 shadow-sm animate__animated animate__fadeInUp animate__delay-1s">
                    <Card.Body>
                      <div className="d-flex justify-content-between align-items-center mb-3">
                        <h5 className="mb-0">
                          <FontAwesomeIcon icon={faMapMarkerAlt} className="me-2 text-primary" />Cairo Transit Map
                        </h5>
                        <div className="d-flex gap-2 align-items-center">
                          {(fromCoord || toCoord || userLocation) && (
                            <span className="badge bg-success">Route Active</span>
                          )}
                          <Button size="sm" variant="outline-secondary" onClick={handleReset}>Reset Map</Button>
                        </div>
                      </div>

                      <div style={{ height: '480px', borderRadius: '12px', overflow: 'hidden', zIndex: 0, position: 'relative' }}>
                        <MapContainer
                          center={CAIRO_CENTER}
                          zoom={12}
                          style={{ width: '100%', height: '100%' }}
                          scrollWheelZoom={true}
                        >
                          {/* Recenter when mapCenter changes */}
                          <MapCenterSetter center={mapCenter} zoom={mapZoom} />

                          {/* OpenStreetMap tiles */}
                          <TileLayer
                            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                            maxZoom={19}
                          />

                          {/* User GPS location marker */}
                          {userLocation && (
                            <Marker position={userLocation} icon={userIcon}>
                              <Popup>📍 Your current location</Popup>
                            </Marker>
                          )}

                          {/* From marker */}
                          {fromCoord && (
                            <Marker position={fromCoord}>
                              <Popup>🟢 <strong>Start:</strong> {startLocation}</Popup>
                            </Marker>
                          )}

                          {/* To marker */}
                          {toCoord && (
                            <Marker position={toCoord}>
                              <Popup>🔴 <strong>Destination:</strong> {destination}</Popup>
                            </Marker>
                          )}

                          {/* Leaflet Routing Machine draws the route */}
                          {fromCoord && toCoord && (
                            <RoutingController
                              fromCoord={fromCoord}
                              toCoord={toCoord}
                              onRouteFound={setRouteInfo}
                            />
                          )}

                          {/* Default markers when no route */}
                          {!fromCoord && !toCoord && !userLocation && (
                            <>
                              <Marker position={[30.0444, 31.2357]}>
                                <Popup>🏛️ Tahrir Square</Popup>
                              </Marker>
                              <Marker position={[30.0626, 31.2497]}>
                                <Popup>🚇 Ramses Station</Popup>
                              </Marker>
                              <Marker position={[30.0761, 31.2936]}>
                                <Popup>🏙️ Nasr City</Popup>
                              </Marker>
                            </>
                          )}
                        </MapContainer>
                      </div>
                    </Card.Body>
                  </Card>

                  {/* Recent Searches */}
                  <Card className="mt-4 border-0 shadow-sm animate__animated animate__fadeInUp animate__delay-2s">
                    <Card.Body>
                      <div className="d-flex justify-content-between align-items-center mb-3">
                        <h5 className="mb-0">Recent Searches</h5>
                        {recentSearches.length > 0 && (
                          <Button size="sm" variant="outline-danger"
                            onClick={() => { setRecentSearches([]); localStorage.removeItem('masar_recent') }}>
                            Clear
                          </Button>
                        )}
                      </div>
                      {recentSearches.length === 0
                        ? <p className="text-muted small mb-0">Your recent routes will appear here after searching.</p>
                        : recentSearches.map((s, i) => (
                          <div key={i} className="recent-search-item" style={{ cursor: 'pointer' }} onClick={() => {
                            setStartLocation(s.from); setDestination(s.to)
                            if (startRef.current) startRef.current.value = s.from
                            if (destRef.current)  destRef.current.value  = s.to
                          }}>
                            <div className="d-flex align-items-start">
                              <span className="me-2 text-muted"><FontAwesomeIcon icon={faSyncAlt} /></span>
                              <div className="flex-grow-1">
                                <div className="fw-bold small">{s.from}</div>
                                <div className="text-muted" style={{ fontSize: '0.8rem' }}>→ {s.to}</div>
                                {s.duration && (
                                  <Badge bg="light" text="dark" className="mt-1" style={{ fontSize: '0.75rem' }}>
                                    <FontAwesomeIcon icon={faClock} className="me-1" />{s.duration} · {s.distance}
                                  </Badge>
                                )}
                              </div>
                              <span className="ms-2 text-muted"><FontAwesomeIcon icon={faArrowRight} /></span>
                            </div>
                          </div>
                        ))}
                    </Card.Body>
                  </Card>
                </Col>

                {/* ── Right column ── */}
                <Col lg={4}>

                  {/* Transport Insights */}
                  <Card className="insights-card mb-3 border-0 shadow-sm animate__animated animate__fadeInRight">
                    <Card.Body>
                      <h6 className="mb-3">
                        <FontAwesomeIcon icon={faChartBar} className="me-2 text-primary" />Transport Insights
                      </h6>
                      {INSIGHTS.map((ins, i) => (
                        <div key={i} className="insight-item d-flex justify-content-between align-items-center">
                          <span className="small">{ins.label}</span>
                          <span className="fw-semibold small" style={{ color: ins.color }}>{ins.value}</span>
                        </div>
                      ))}
                    </Card.Body>
                  </Card>

                  {/* Fare Calculator */}
                  <Card className="suggestions-card mb-3 border-0 shadow-sm animate__animated animate__fadeInRight animate__delay-1s">
                    <Card.Body>
                      <h6 className="mb-3">
                        <FontAwesomeIcon icon={faMoneyBillWave} className="me-2 text-warning" />Fare Calculator
                      </h6>
                      <div className="input-group mb-2">
                        <Form.Control type="number" placeholder="Distance in km" min="0.5" step="0.5"
                          value={fareKm} onChange={e => { setFareKm(e.target.value); setFareResult(null) }} size="sm" />
                        <Button size="sm" variant="primary" onClick={calculateFare}>Calculate</Button>
                      </div>
                      {fareResult && (
                        <div className="fare-table animate__animated animate__fadeIn">
                          <div className="fare-row">
                            <FontAwesomeIcon icon={faSubway} className="me-2 text-primary" />
                            <span>Metro</span><strong>{fareResult.metro} EGP</strong>
                          </div>
                          <div className="fare-row">
                            <FontAwesomeIcon icon={faBus} className="me-2 text-success" />
                            <span>Bus</span><strong>{fareResult.bus} EGP</strong>
                          </div>
                          <div className="fare-row">
                            <FontAwesomeIcon icon={faShuttleVan} className="me-2 text-warning" />
                            <span>Microbus</span><strong>{fareResult.micro} EGP</strong>
                          </div>
                          <small className="text-muted">Estimated for {fareResult.km} km</small>
                        </div>
                      )}
                    </Card.Body>
                  </Card>

                  {/* Smart Suggestions */}
                  <Card className="suggestions-card border-0 shadow-sm animate__animated animate__fadeInRight animate__delay-2s">
                    <Card.Body>
                      <h6 className="mb-3">Smart Suggestions</h6>
                      {[
                        'Consider Metro first during peak hours.',
                        'Balanced routes reduce uncertainty and walking time.',
                        'Accessibility mode available in Settings.',
                        'Offline mode stores last route for offline use.',
                        'Public transport only — no taxis or ride-hailing.',
                      ].map((s, i) => (
                        <div key={i} className="suggestion-item">
                          <FontAwesomeIcon icon={faCheck} className="text-success me-2" />
                          <span className="small">{s}</span>
                        </div>
                      ))}
                      <div className="mt-3 d-flex flex-wrap gap-2">
                        <Button size="sm" variant="outline-primary" onClick={() => setShowFareModal(true)}>
                          <FontAwesomeIcon icon={faMoneyBill} className="me-1" />Fare Info
                        </Button>
                        <Button size="sm" variant="outline-primary" onClick={() => window.location.href = '/route-search'}>
                          <FontAwesomeIcon icon={faSyncAlt} className="me-1" />Compare
                        </Button>
                        <Button size="sm" variant="outline-secondary" onClick={() => window.location.href = '/admin'}>
                          <FontAwesomeIcon icon={faCog} className="me-1" />Settings
                        </Button>
                      </div>
                      <div className="mt-3 text-center small text-muted">
                        <FontAwesomeIcon icon={faHeart} className="text-danger me-1" />
                        Built for clarity, safety &amp; speed.
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
              </Row>
            </div>
          </Col>
        </Row>
      </Container>

      {/* ── Fare Info Modal ── */}
      <Modal show={showFareModal} onHide={() => setShowFareModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title><FontAwesomeIcon icon={faMoneyBillWave} className="me-2 text-warning" />Cairo Fare Guide</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <h6 className="text-primary">Metro Fares</h6>
          <ul className="small">
            <li>Zone 1 (1–9 stops): <strong>7 EGP</strong></li>
            <li>Zone 2 (10–16 stops): <strong>10 EGP</strong></li>
            <li>Zone 3 (17+ stops): <strong>15 EGP</strong></li>
          </ul>
          <h6 className="text-success">Bus Fares</h6>
          <ul className="small">
            <li>Short (&lt;10 stops): <strong>5 EGP</strong></li>
            <li>Medium (10–20): <strong>6 EGP</strong></li>
            <li>Long (20+): <strong>8 EGP</strong></li>
          </ul>
          <h6 className="text-warning">Microbus Fares</h6>
          <ul className="small">
            <li>Standard: <strong>4 EGP</strong></li>
            <li>Peak hours: <strong>5 EGP</strong></li>
            <li>Air-conditioned: <strong>8 EGP</strong></li>
          </ul>
          <p className="text-muted small mb-0">Fares are approximate and subject to change.</p>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="primary" onClick={() => setShowFareModal(false)}>Close</Button>
        </Modal.Footer>
      </Modal>

      {/* ── Voice Navigation Modal ── */}
      <Modal show={showVoiceModal} onHide={() => { setShowVoiceModal(false); window.speechSynthesis?.cancel() }} centered>
        <Modal.Header closeButton>
          <Modal.Title><FontAwesomeIcon icon={faMobileAlt} className="me-2" />Voice Navigation</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {routeInfo?.steps?.length > 0 ? (
            <>
              <p className="text-muted small mb-3">Step {voiceStep + 1} of {routeInfo.steps.length}</p>
              <div className="voice-step p-3 rounded"
                style={{ background: '#f0f5ff', border: '1px solid #1C74E920', fontSize: '1rem', lineHeight: '1.6' }}>
                {routeInfo.steps[voiceStep]?.instructions}
              </div>
              <div className="d-flex gap-2 mt-3">
                <Button variant="outline-secondary" disabled={voiceStep === 0}
                  onClick={() => { const p = voiceStep-1; setVoiceStep(p); speakStep(routeInfo.steps[p].instructions) }}>
                  ← Prev
                </Button>
                <Button variant="primary" className="flex-fill"
                  onClick={() => speakStep(routeInfo.steps[voiceStep].instructions)}>
                  🔊 Repeat
                </Button>
                <Button variant="outline-secondary" disabled={voiceStep >= routeInfo.steps.length-1}
                  onClick={() => { const n = voiceStep+1; setVoiceStep(n); speakStep(routeInfo.steps[n].instructions) }}>
                  Next →
                </Button>
              </div>
            </>
          ) : (
            <div className="text-center py-3 text-muted">
              <FontAwesomeIcon icon={faSearch} size="2x" className="mb-3" />
              <p>Search a route first to enable voice navigation.</p>
              <Button variant="primary" onClick={() => setShowVoiceModal(false)}>Search a Route</Button>
            </div>
          )}
        </Modal.Body>
      </Modal>
    </div>
  )
}

export default Home
