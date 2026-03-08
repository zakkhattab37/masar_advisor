import { useState, useRef, useCallback, useEffect } from 'react'
import { Container, Row, Col, Form, Button, Card, Badge, Alert, Modal } from 'react-bootstrap'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faLandmark, faSubway, faMapMarkerAlt, faBullseye, faSearch,
  faMap, faMobileAlt, faBus, faShuttleVan, faSyncAlt, faArrowRight,
  faChartBar, faCheck, faTrafficLight, faMoneyBillWave, faCog, faHeart,
  faCrosshairs, faSpinner, faExchangeAlt, faInfoCircle, faTimes,
  faClock, faMoneyBill, faWalking, faRoute
} from '@fortawesome/free-solid-svg-icons'
import {
  GoogleMap, useJsApiLoader, Marker, DirectionsRenderer, Autocomplete
} from '@react-google-maps/api'
import { useOutletContext } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import './Home.css'

const GOOGLE_MAPS_API_KEY = 'AIzaSyCtFZinRX2bbk7iFT2P0uCEV9JDoQ8C16A'
const LIBRARIES = ['places']

const CAIRO_CENTER = { lat: 30.0444, lng: 31.2357 }

const mapOptions = {
  zoomControl: true,
  mapTypeControl: false,
  streetViewControl: false,
  fullscreenControl: true,
  styles: [
    { featureType: 'poi', elementType: 'labels.text.fill', stylers: [{ color: '#747474' }] },
    { featureType: 'poi.park', elementType: 'geometry.fill', stylers: [{ color: '#e5f5e0' }] },
    { featureType: 'road.highway', elementType: 'geometry.fill', stylers: [{ color: '#ffffff' }] },
    { featureType: 'water', elementType: 'geometry.fill', stylers: [{ color: '#c9e7f2' }] },
    { featureType: 'transit.station', elementType: 'geometry.fill', stylers: [{ color: '#eeeeee' }] },
  ]
}

const TRANSPORT_MODES = [
  { icon: faSubway, label: 'Metro', color: '#1C74E9', bg: '#e8f1fd' },
  { icon: faBus, label: 'Bus', color: '#3C9C5C', bg: '#e8f5ee' },
  { icon: faShuttleVan, label: 'Microbus', color: '#C37507', bg: '#fdf3e3' },
]

const INSIGHTS = [
  { label: 'Metro Efficiency', value: 'High', color: '#3C9C5C' },
  { label: 'Average Bus Fare', value: '8.50 EGP', color: '#1C74E9' },
  { label: 'Peak Hours', value: '8–10 AM', color: '#E31C1C' },
  { label: 'Active Routes', value: '456', color: '#C37507' },
]

function Home() {
  const { sidebarOpen } = useOutletContext()

  // Google Maps
  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: GOOGLE_MAPS_API_KEY,
    libraries: LIBRARIES
  })
  const [mapInstance, setMapInstance] = useState(null)
  const onMapLoad = useCallback((map) => setMapInstance(map), [])
  const onMapUnmount = useCallback(() => setMapInstance(null), [])

  // Search inputs
  const [startLocation, setStartLocation] = useState('')
  const [destination, setDestination] = useState('')
  const startRef = useRef(null)
  const destRef = useRef(null)
  const startAutocompleteRef = useRef(null)
  const destAutocompleteRef = useRef(null)

  // Route / map state
  const [directions, setDirections] = useState(null)
  const [routeInfo, setRouteInfo] = useState(null)
  const [searching, setSearching] = useState(false)
  const [gpsLoading, setGpsLoading] = useState(false)
  const [error, setError] = useState('')
  const [mapCenter, setMapCenter] = useState(CAIRO_CENTER)
  const [mapZoom, setMapZoom] = useState(12)
  const [userLocation, setUserLocation] = useState(null)

  // Fare calculator modal
  const [showFareModal, setShowFareModal] = useState(false)
  const [fareResult, setFareResult] = useState(null)
  const [fareKm, setFareKm] = useState('')

  // Traffic modal
  const [showTrafficModal, setShowTrafficModal] = useState(false)
  const [trafficLayer, setTrafficLayer] = useState(null)

  // Voice navigation modal
  const [showVoiceModal, setShowVoiceModal] = useState(false)
  const [voiceStep, setVoiceStep] = useState(0)

  // ── Autocomplete handlers ──────────────────────────
  const onStartAutocompleteLoad = (ac) => { startAutocompleteRef.current = ac }
  const onDestAutocompleteLoad  = (ac) => { destAutocompleteRef.current = ac }

  const onStartPlaceChanged = () => {
    if (startAutocompleteRef.current) {
      const place = startAutocompleteRef.current.getPlace()
      if (place?.formatted_address) setStartLocation(place.formatted_address)
      else if (place?.name) setStartLocation(place.name)
    }
  }

  const onDestPlaceChanged = () => {
    if (destAutocompleteRef.current) {
      const place = destAutocompleteRef.current.getPlace()
      if (place?.formatted_address) setDestination(place.formatted_address)
      else if (place?.name) setDestination(place.name)
    }
  }

  // ── GPS / Geolocation ────────────────────────────
  const handleGPS = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.')
      return
    }
    setGpsLoading(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords
        setUserLocation({ lat: latitude, lng: longitude })
        setMapCenter({ lat: latitude, lng: longitude })
        setMapZoom(15)
        // Reverse geocode using Google Geocoder
        const geocoder = new window.google.maps.Geocoder()
        geocoder.geocode({ location: { lat: latitude, lng: longitude } }, (results, status) => {
          if (status === 'OK' && results[0]) {
            setStartLocation(results[0].formatted_address)
            if (startRef.current) startRef.current.value = results[0].formatted_address
          } else {
            setStartLocation(`${latitude.toFixed(5)}, ${longitude.toFixed(5)}`)
          }
          setGpsLoading(false)
        })
      },
      (err) => {
        setError('Unable to get your location. Please allow location access.')
        setGpsLoading(false)
      },
      { timeout: 10000 }
    )
  }

  // ── Swap ──────────────────────────────────────────
  const handleSwap = () => {
    const tmp = startLocation
    setStartLocation(destination)
    setDestination(tmp)
    setDirections(null)
    setRouteInfo(null)
    setError('')
  }

  // ── Route Search ─────────────────────────────────
  const handleSearch = async (e) => {
    e.preventDefault()
    setError('')
    const from = startRef.current?.value || startLocation
    const to   = destRef.current?.value  || destination
    if (!from.trim()) { setError('Please enter your starting location.'); return }
    if (!to.trim())   { setError('Please enter your destination.'); return }
    if (from.trim().toLowerCase() === to.trim().toLowerCase()) {
      setError('Start and destination cannot be the same.'); return
    }

    setSearching(true)
    setDirections(null)
    setRouteInfo(null)

    const directionsService = new window.google.maps.DirectionsService()
    directionsService.route(
      {
        origin: from,
        destination: to,
        travelMode: window.google.maps.TravelMode.TRANSIT,
        transitOptions: { modes: ['BUS', 'SUBWAY', 'TRAIN', 'TRAM'] },
        region: 'EG'
      },
      (result, status) => {
        setSearching(false)
        if (status === 'OK') {
          setDirections(result)
          const leg = result.routes[0].legs[0]
          setRouteInfo({
            duration: leg.duration.text,
            distance: leg.distance.text,
            startAddress: leg.start_address,
            endAddress: leg.end_address,
            steps: leg.steps,
          })
          // Fit map to route
          if (mapInstance) {
            const bounds = new window.google.maps.LatLngBounds()
            leg.steps.forEach(step => {
              bounds.extend(step.start_location)
              bounds.extend(step.end_location)
            })
            mapInstance.fitBounds(bounds)
          }
        } else if (status === 'ZERO_RESULTS') {
          setError('No transit route found between these locations. Cairo transit coverage may be limited in the API. Try Route Search page for full mock routes.')
        } else {
          setError(`Route search failed (${status}). Please check the addresses and try again.`)
        }
      }
    )
  }

  // ── Plan Your Trip ───────────────────────────────
  const handlePlanTrip = () => {
    window.open(
      `https://www.google.com/maps/dir/${encodeURIComponent(startLocation || 'Cairo, Egypt')}/${encodeURIComponent(destination || 'Nasr City, Cairo')}/@30.0444,31.2357,12z/data=!4m2!4m1!3e3`,
      '_blank'
    )
  }

  // ── Traffic Layer ────────────────────────────────
  const handleTrafficToggle = () => {
    if (!mapInstance) return
    setShowTrafficModal(true)
    if (!trafficLayer) {
      const tl = new window.google.maps.TrafficLayer()
      tl.setMap(mapInstance)
      setTrafficLayer(tl)
    } else {
      trafficLayer.setMap(null)
      setTrafficLayer(null)
    }
  }

  // ── Fare Calculator ──────────────────────────────
  const calculateFare = () => {
    const km = parseFloat(fareKm)
    if (isNaN(km) || km <= 0) return
    // Cairo metro zones + bus rough estimate
    let metro = km <= 9 ? 7 : km <= 16 ? 10 : 15
    let bus    = km <= 10 ? 5 : km <= 20 ? 6 : 8
    let micro  = km <= 10 ? 4 : 5
    setFareResult({ metro, bus, micro, km: km.toFixed(1) })
  }

  // ── Voice Navigation ─────────────────────────────
  const speakStep = (text) => {
    if ('speechSynthesis' in window) {
      const utter = new SpeechSynthesisUtterance(text)
      utter.lang = 'en-US'
      utter.rate = 0.9
      window.speechSynthesis.speak(utter)
    }
  }

  const handleVoiceNav = () => {
    if (routeInfo?.steps?.length > 0) {
      setShowVoiceModal(true)
      setVoiceStep(0)
      speakStep(routeInfo.steps[0].instructions?.replace(/<[^>]*>/g, '') || 'Starting navigation')
    } else {
      setShowVoiceModal(true)
    }
  }

  // ── Route Map button ─────────────────────────────
  const handleRouteMap = () => {
    if (mapInstance) {
      mapInstance.setZoom(11)
      mapInstance.setCenter(CAIRO_CENTER)
    }
    // Scroll to map
    document.getElementById('home-map-section')?.scrollIntoView({ behavior: 'smooth' })
  }

  // Recent searches (localStorage)
  const [recentSearches, setRecentSearches] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('masar_recent') || '[]').slice(0, 4)
    } catch { return [] }
  })

  useEffect(() => {
    if (routeInfo) {
      const entry = {
        from: startLocation,
        to: destination,
        duration: routeInfo.duration,
        distance: routeInfo.distance,
        ts: Date.now()
      }
      const updated = [entry, ...recentSearches.filter(r => r.from !== entry.from || r.to !== entry.to)].slice(0, 4)
      setRecentSearches(updated)
      localStorage.setItem('masar_recent', JSON.stringify(updated))
    }
  }, [routeInfo])

  // ── Compare Routes ───────────────────────────────
  const handleCompare = () => {
    window.location.href = '/route-search'
  }

  // ─────────────────────────────────────────────────
  return (
    <div className="home-layout">
      <Container fluid>
        <Row>
          <Col lg={2}>
            <Sidebar sidebarOpen={sidebarOpen} />
          </Col>

          <Col lg={sidebarOpen ? 10 : 12} className={`main-col ${sidebarOpen ? 'main-col-with-sidebar' : 'full-width'}`}>
            <div className="main-content-area">

              {/* Hero */}
              <div className="hero-section-home animate__animated animate__fadeIn">
                <h1 className="hero-title animate__animated animate__fadeInDown">Cairo's Smarter Way to Move</h1>
                <p className="hero-subtitle animate__animated animate__fadeInUp animate__delay-1s">
                  Move smarter across Egypt's busiest city — no taxis, no ride-hailing, only real public transport.
                </p>
              </div>

              {error && (
                <Alert variant="danger" className="mx-4 mb-0 animate__animated animate__headShake d-flex align-items-center gap-2" onClose={() => setError('')} dismissible>
                  <FontAwesomeIcon icon={faInfoCircle} /> {error}
                </Alert>
              )}

              <Row className="mt-4 g-4">
                {/* ── Search + Map ── */}
                <Col lg={8}>

                  {/* Search Form */}
                  <Card className="search-card animate__animated animate__fadeInLeft border-0 shadow-sm">
                    <Card.Body>
                      <div className="search-header">
                        <span className="search-icon"><FontAwesomeIcon icon={faBullseye} /></span>
                        <span className="search-title">Find Your Route</span>
                        <button
                          type="button"
                          className="gps-btn ms-auto"
                          onClick={handleGPS}
                          disabled={!isLoaded || gpsLoading}
                          title="Use my current location as start"
                        >
                          {gpsLoading
                            ? <FontAwesomeIcon icon={faSpinner} spin />
                            : <FontAwesomeIcon icon={faCrosshairs} />}
                          &nbsp;GPS
                        </button>
                      </div>

                      <Form onSubmit={handleSearch} className="mt-4">
                        <Form.Group className="mb-3">
                          <div className="input-with-icon position-relative">
                            <span className="input-icon" style={{ color: '#1C74E9' }}>
                              <FontAwesomeIcon icon={faBullseye} />
                            </span>
                            {isLoaded ? (
                              <Autocomplete
                                onLoad={onStartAutocompleteLoad}
                                onPlaceChanged={onStartPlaceChanged}
                                options={{ componentRestrictions: { country: 'eg' } }}
                              >
                                <input
                                  ref={startRef}
                                  type="text"
                                  className="form-control location-input"
                                  placeholder="Starting point (e.g. Dokki Station)"
                                  value={startLocation}
                                  onChange={e => setStartLocation(e.target.value)}
                                  autoComplete="off"
                                />
                              </Autocomplete>
                            ) : (
                              <Form.Control
                                type="text"
                                placeholder="Loading Google Maps…"
                                disabled
                                className="location-input"
                              />
                            )}
                          </div>
                        </Form.Group>

                        {/* Swap button */}
                        <div className="text-center mb-3">
                          <button type="button" className="swap-inline-btn" onClick={handleSwap} title="Swap">
                            <FontAwesomeIcon icon={faExchangeAlt} />
                          </button>
                        </div>

                        <Form.Group className="mb-4">
                          <div className="input-with-icon position-relative">
                            <span className="input-icon" style={{ color: '#E31C1C' }}>
                              <FontAwesomeIcon icon={faMapMarkerAlt} />
                            </span>
                            {isLoaded ? (
                              <Autocomplete
                                onLoad={onDestAutocompleteLoad}
                                onPlaceChanged={onDestPlaceChanged}
                                options={{ componentRestrictions: { country: 'eg' } }}
                              >
                                <input
                                  ref={destRef}
                                  type="text"
                                  className="form-control location-input"
                                  placeholder="Destination (e.g. Nasr City, Cairo)"
                                  value={destination}
                                  onChange={e => setDestination(e.target.value)}
                                  autoComplete="off"
                                />
                              </Autocomplete>
                            ) : (
                              <Form.Control type="text" placeholder="Loading…" disabled className="location-input" />
                            )}
                          </div>
                        </Form.Group>

                        <Button type="submit" className="btn-search w-100 mb-3" disabled={!isLoaded || searching}>
                          {searching
                            ? <><FontAwesomeIcon icon={faSpinner} spin className="me-2" /> Searching Transit Routes…</>
                            : <><FontAwesomeIcon icon={faSearch} className="me-2" /> Search Public Transport Routes</>}
                        </Button>

                        <div className="d-flex gap-2 mb-3 flex-wrap">
                          <Button variant="outline-primary" className="flex-fill" onClick={handlePlanTrip}>
                            <FontAwesomeIcon icon={faMap} className="me-2" /> Plan Trip in Google Maps
                          </Button>
                          <Button variant="outline-secondary" className="flex-fill" onClick={handleVoiceNav}>
                            <FontAwesomeIcon icon={faMobileAlt} className="me-2" /> Voice Navigation
                          </Button>
                          <Button variant="outline-secondary" onClick={handleRouteMap}>
                            <FontAwesomeIcon icon={faRoute} className="me-2" /> Route Map
                          </Button>
                        </div>

                        <div className="transport-modes">
                          {TRANSPORT_MODES.map(m => (
                            <Badge key={m.label} className="mode-badge" style={{ background: m.bg, color: m.color }}>
                              <FontAwesomeIcon icon={m.icon} className="me-1" /> {m.label}
                            </Badge>
                          ))}
                        </div>
                      </Form>

                      {/* Route Result Summary */}
                      {routeInfo && (
                        <div className="route-result animate__animated animate__fadeInUp">
                          <div className="route-result__header">
                            <FontAwesomeIcon icon={faCheck} className="text-success me-2" />
                            Route Found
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
                          <div className="route-result__address">
                            <small className="text-muted">
                              {routeInfo.startAddress} → {routeInfo.endAddress}
                            </small>
                          </div>
                          {/* Step-by-step */}
                          <div className="route-steps">
                            {routeInfo.steps?.slice(0, 6).map((step, i) => (
                              <div key={i} className="route-step">
                                <span className="route-step__num">{i + 1}</span>
                                <span
                                  className="route-step__text"
                                  dangerouslySetInnerHTML={{ __html: step.instructions }}
                                />
                                {step.duration && (
                                  <span className="route-step__dur">{step.duration.text}</span>
                                )}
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

                  {/* Map */}
                  <Card id="home-map-section" className="mt-4 animate__animated animate__fadeInUp animate__delay-1s border-0 shadow-sm">
                    <Card.Body>
                      <div className="d-flex justify-content-between align-items-center mb-3">
                        <h5 className="mb-0">
                          <FontAwesomeIcon icon={faMapMarkerAlt} className="me-2 text-primary" /> Cairo Transit Map
                        </h5>
                        <div className="d-flex gap-2">
                          <Button
                            size="sm"
                            variant={trafficLayer ? 'primary' : 'outline-secondary'}
                            onClick={handleTrafficToggle}
                            disabled={!isLoaded}
                          >
                            <FontAwesomeIcon icon={faTrafficLight} className="me-1" />
                            {trafficLayer ? 'Traffic: ON' : 'Traffic'}
                          </Button>
                          <Button size="sm" variant="outline-secondary" onClick={() => { setDirections(null); setRouteInfo(null); setMapCenter(CAIRO_CENTER); setMapZoom(12) }}>
                            Reset Map
                          </Button>
                        </div>
                      </div>

                      <div style={{ height: '450px', borderRadius: '12px', overflow: 'hidden' }}>
                        {isLoaded ? (
                          <GoogleMap
                            mapContainerStyle={{ width: '100%', height: '100%', borderRadius: '12px' }}
                            center={mapCenter}
                            zoom={mapZoom}
                            onLoad={onMapLoad}
                            onUnmount={onMapUnmount}
                            options={mapOptions}
                          >
                            {/* User location marker */}
                            {userLocation && (
                              <Marker
                                position={userLocation}
                                title="Your location"
                                icon={{
                                  path: window.google.maps.SymbolPath.CIRCLE,
                                  scale: 10,
                                  fillColor: '#1C74E9',
                                  fillOpacity: 1,
                                  strokeColor: 'white',
                                  strokeWeight: 3,
                                }}
                              />
                            )}
                            {/* Route directions */}
                            {directions && (
                              <DirectionsRenderer
                                directions={directions}
                                options={{
                                  suppressMarkers: false,
                                  polylineOptions: {
                                    strokeColor: '#1C74E9',
                                    strokeWeight: 5,
                                    strokeOpacity: 0.85
                                  }
                                }}
                              />
                            )}
                            {/* Default markers when no route */}
                            {!directions && (
                              <>
                                <Marker position={{ lat: 30.0444, lng: 31.2357 }} title="Tahrir Square" />
                                <Marker position={{ lat: 30.0500, lng: 31.2500 }} title="Cairo Salah Salem" />
                              </>
                            )}
                          </GoogleMap>
                        ) : (
                          <div style={{ height: '450px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8f9fa', borderRadius: '12px' }}>
                            <div className="text-center text-muted">
                              <FontAwesomeIcon icon={faSpinner} spin size="2x" className="mb-3 text-primary" />
                              <p className="mb-0">Loading Google Maps…</p>
                            </div>
                          </div>
                        )}
                      </div>
                    </Card.Body>
                  </Card>

                  {/* Recent Searches */}
                  <Card className="mt-4 animate__animated animate__fadeInUp animate__delay-2s border-0 shadow-sm">
                    <Card.Body>
                      <div className="d-flex justify-content-between align-items-center mb-3">
                        <h5 className="mb-0">Recent Searches</h5>
                        {recentSearches.length > 0 && (
                          <Button size="sm" variant="outline-danger" onClick={() => { setRecentSearches([]); localStorage.removeItem('masar_recent') }}>
                            Clear
                          </Button>
                        )}
                      </div>
                      {recentSearches.length === 0 ? (
                        <p className="text-muted small mb-0">Your recent routes will appear here after searching.</p>
                      ) : (
                        recentSearches.map((s, i) => (
                          <div
                            key={i}
                            className="recent-search-item"
                            style={{ cursor: 'pointer' }}
                            onClick={() => {
                              setStartLocation(s.from)
                              setDestination(s.to)
                              if (startRef.current) startRef.current.value = s.from
                              if (destRef.current) destRef.current.value = s.to
                            }}
                          >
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
                        ))
                      )}
                    </Card.Body>
                  </Card>
                </Col>

                {/* ── Right Panel ── */}
                <Col lg={4}>
                  {/* Transport Insights */}
                  <Card className="insights-card mb-3 animate__animated animate__fadeInRight border-0 shadow-sm">
                    <Card.Body>
                      <h6 className="mb-3">
                        <FontAwesomeIcon icon={faChartBar} className="me-2 text-primary" /> Transport Insights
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
                  <Card className="suggestions-card mb-3 animate__animated animate__fadeInRight animate__delay-1s border-0 shadow-sm">
                    <Card.Body>
                      <h6 className="mb-3">
                        <FontAwesomeIcon icon={faMoneyBillWave} className="me-2 text-warning" /> Fare Calculator
                      </h6>
                      <div className="input-group mb-2">
                        <Form.Control
                          type="number"
                          placeholder="Distance in km"
                          min="0.5"
                          step="0.5"
                          value={fareKm}
                          onChange={e => { setFareKm(e.target.value); setFareResult(null) }}
                          size="sm"
                        />
                        <Button size="sm" variant="primary" onClick={calculateFare}>Calculate</Button>
                      </div>
                      {fareResult && (
                        <div className="fare-table animate__animated animate__fadeIn">
                          <div className="fare-row"><FontAwesomeIcon icon={faSubway} className="me-2 text-primary" /><span>Metro</span><strong>{fareResult.metro} EGP</strong></div>
                          <div className="fare-row"><FontAwesomeIcon icon={faBus} className="me-2 text-success" /><span>Bus</span><strong>{fareResult.bus} EGP</strong></div>
                          <div className="fare-row"><FontAwesomeIcon icon={faShuttleVan} className="me-2 text-warning" /><span>Microbus</span><strong>{fareResult.micro} EGP</strong></div>
                          <small className="text-muted">Estimated for {fareResult.km} km</small>
                        </div>
                      )}
                    </Card.Body>
                  </Card>

                  {/* Suggestions panel */}
                  <Card className="suggestions-card animate__animated animate__fadeInRight animate__delay-2s border-0 shadow-sm">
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
                        <Button size="sm" variant={trafficLayer ? 'primary' : 'outline-primary'} onClick={handleTrafficToggle} disabled={!isLoaded}>
                          <FontAwesomeIcon icon={faTrafficLight} className="me-1" /> Traffic
                        </Button>
                        <Button size="sm" variant="outline-primary" onClick={() => setShowFareModal(true)}>
                          <FontAwesomeIcon icon={faMoneyBill} className="me-1" /> Fare Info
                        </Button>
                        <Button size="sm" variant="outline-primary" onClick={handleCompare}>
                          <FontAwesomeIcon icon={faSyncAlt} className="me-1" /> Compare
                        </Button>
                        <Button size="sm" variant="outline-secondary" onClick={() => window.location.href = '/admin'}>
                          <FontAwesomeIcon icon={faCog} className="me-1" /> Settings
                        </Button>
                      </div>

                      <div className="mt-3 text-center small text-muted">
                        <FontAwesomeIcon icon={faHeart} className="text-danger me-1" /> Built for clarity, safety &amp; speed.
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
          <Modal.Title><FontAwesomeIcon icon={faMoneyBillWave} className="me-2 text-warning" /> Cairo Fare Guide</Modal.Title>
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
            <li>Short route (&lt;10 stops): <strong>5 EGP</strong></li>
            <li>Medium route (10–20 stops): <strong>6 EGP</strong></li>
            <li>Long route (20+ stops): <strong>8 EGP</strong></li>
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
          <Modal.Title><FontAwesomeIcon icon={faMobileAlt} className="me-2" /> Voice Navigation</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {routeInfo?.steps?.length > 0 ? (
            <>
              <p className="text-muted small mb-3">
                Step {voiceStep + 1} of {routeInfo.steps.length}
              </p>
              <div
                className="voice-step p-3 rounded"
                style={{ background: '#f0f5ff', border: '1px solid #1C74E920', fontSize: '1rem', lineHeight: '1.6' }}
                dangerouslySetInnerHTML={{ __html: routeInfo.steps[voiceStep]?.instructions || '' }}
              />
              <div className="d-flex gap-2 mt-3">
                <Button
                  variant="outline-secondary"
                  disabled={voiceStep === 0}
                  onClick={() => {
                    const prev = voiceStep - 1
                    setVoiceStep(prev)
                    speakStep(routeInfo.steps[prev].instructions?.replace(/<[^>]*>/g, ''))
                  }}
                >← Previous</Button>
                <Button
                  variant="primary"
                  className="flex-fill"
                  onClick={() => speakStep(routeInfo.steps[voiceStep].instructions?.replace(/<[^>]*>/g, ''))}
                >
                  🔊 Repeat
                </Button>
                <Button
                  variant="outline-secondary"
                  disabled={voiceStep >= routeInfo.steps.length - 1}
                  onClick={() => {
                    const next = voiceStep + 1
                    setVoiceStep(next)
                    speakStep(routeInfo.steps[next].instructions?.replace(/<[^>]*>/g, ''))
                  }}
                >Next →</Button>
              </div>
            </>
          ) : (
            <div className="text-center py-3 text-muted">
              <FontAwesomeIcon icon={faSearch} size="2x" className="mb-3" />
              <p>Search for a route first to enable voice navigation.</p>
              <Button variant="primary" onClick={() => setShowVoiceModal(false)}>Search a Route</Button>
            </div>
          )}
        </Modal.Body>
      </Modal>

      {/* ── Traffic info Modal ── */}
      <Modal show={showTrafficModal} onHide={() => setShowTrafficModal(false)} centered size="sm">
        <Modal.Header closeButton>
          <Modal.Title><FontAwesomeIcon icon={faTrafficLight} className="me-2" /> Traffic Layer</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p className="mb-2">Traffic layer is now <strong className={trafficLayer ? 'text-success' : 'text-secondary'}>{trafficLayer ? 'ON' : 'OFF'}</strong> on the map.</p>
          <ul className="small mb-0">
            <li><span className="badge bg-success me-1">&nbsp;</span> Green — Free flow</li>
            <li><span className="badge bg-warning me-1">&nbsp;</span> Yellow — Moderate</li>
            <li><span className="badge bg-danger me-1">&nbsp;</span> Red — Heavy traffic</li>
          </ul>
        </Modal.Body>
        <Modal.Footer>
          <Button size="sm" variant="primary" onClick={() => setShowTrafficModal(false)}>Got it</Button>
        </Modal.Footer>
      </Modal>
    </div>
  )
}

export default Home
