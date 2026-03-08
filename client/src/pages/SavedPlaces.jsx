import { useState, useEffect, useRef, useCallback } from 'react'
import {
  Container, Row, Col, Card, Button, Form,
  Badge, Spinner, Alert, InputGroup
} from 'react-bootstrap'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faHome, faBuilding, faCoffee, faMapMarkerAlt, faMap,
  faTrash, faCrosshairs, faSearch, faSpinner,
  faStar, faShoppingBag, faCheck, faTimes, faInfoCircle,
  faLocationArrow, faRoute, faExchangeAlt, faClock,
  faRoad, faArrowRight, faPlay
} from '@fortawesome/free-solid-svg-icons'
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMapEvents, useMap } from 'react-leaflet'
import L from 'leaflet'
import { useOutletContext } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import api from '../api'
import './SavedPlaces.css'
import './RouteSearch.css'


// ── Category config ───────────────────────────────────────
const CATEGORIES = [
  { value: 'Residence', label: 'Home',      icon: faHome,         color: '#1C74E9', bg: '#e8f1fd' },
  { value: 'Work',      label: 'Work',      icon: faBuilding,     color: '#3C9C5C', bg: '#e8f5ee' },
  { value: 'Food',      label: 'Food',      icon: faCoffee,       color: '#C37507', bg: '#fdf3e3' },
  { value: 'Shopping',  label: 'Shopping',  icon: faShoppingBag,  color: '#9C27B0', bg: '#f3e5f5' },
  { value: 'Favourite', label: 'Favourite', icon: faStar,         color: '#E31C1C', bg: '#fdeaea' },
  { value: 'Other',     label: 'Other',     icon: faMapMarkerAlt, color: '#607D8B', bg: '#eceff1' },
]
const getCat = (v) => CATEGORIES.find(c => c.value === v) || CATEGORIES[CATEGORIES.length - 1]

// ── Custom SVG pins ───────────────────────────────────────
function makePinIcon(color, pulse = false) {
  return L.divIcon({
    className: '',
    html: `<div style="position:relative;width:28px;height:36px;">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 32" width="28" height="36">
        <path d="M12 0C7.58 0 4 3.58 4 8c0 7 8 20 8 20s8-13 8-20c0-4.42-3.58-8-8-8z"
          fill="${color}" stroke="white" stroke-width="1.5"/>
        <circle cx="12" cy="8" r="3.5" fill="white" opacity="0.9"/>
      </svg>
      ${pulse ? `<div style="position:absolute;top:2px;left:2px;width:24px;height:24px;border-radius:50%;background:${color};opacity:0.3;animation:pin-pulse 1.5s infinite;"></div>` : ''}
    </div>`,
    iconSize: [28, 36], iconAnchor: [14, 36], popupAnchor: [0, -36],
  })
}

const selectedIcon = makePinIcon('#E31C1C', true)
const tripFromIcon = makePinIcon('#22c55e')
const tripToIcon   = makePinIcon('#ef4444')

// ── Nominatim helpers ─────────────────────────────────────
async function nominatimSearch(q) {
  const r = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&countrycodes=eg&format=json&limit=5`, { headers: { 'Accept-Language': 'en' } })
  return r.json()
}
async function reverseGeocode(lat, lon) {
  const r = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`, { headers: { 'Accept-Language': 'en' } })
  const d = await r.json()
  return d.display_name || `${lat.toFixed(5)}, ${lon.toFixed(5)}`
}

// ── Map helpers ───────────────────────────────────────────
function MapClickHandler({ onMapClick }) {
  useMapEvents({ click: (e) => onMapClick(e.latlng) })
  return null
}

function FlyTo({ target, zoom = 15 }) {
  const map = useMap()
  useEffect(() => { if (target) map.flyTo(target, zoom, { duration: 1.2 }) }, [target])
  return null
}

// ── Direct OSRM fetch ─────────────────────────────────────
async function fetchOSRMRoute(from, to) {
  // OSRM expects lon,lat order
  const url = `https://router.project-osrm.org/route/v1/driving/` +
    `${from[1]},${from[0]};${to[1]},${to[0]}` +
    `?overview=full&geometries=geojson&steps=true&annotations=false`
  const r = await fetch(url)
  if (!r.ok) throw new Error('OSRM error')
  const data = await r.json()
  if (data.code !== 'Ok' || !data.routes?.length) throw new Error('No route')

  const route = data.routes[0]
  // Full polyline coords [lat,lng]
  const coords = route.geometry.coordinates.map(([lng, lat]) => [lat, lng])

  // Steps with EXACT maneuver location from the raw OSRM response
  const steps = []
  let idx = 0
  for (const leg of route.legs) {
    for (const step of leg.steps) {
      idx++
      const [mLng, mLat] = step.maneuver.location
      const modifier = step.maneuver.modifier || ''
      const mtype    = step.maneuver.type    || ''
      steps.push({
        index:    idx,
        text:     step.name
          ? `${mtype}${modifier ? ' ' + modifier : ''} onto ${step.name}`
          : `${mtype}${modifier ? ' ' + modifier : ''}`,
        type:     mtype,
        modifier: modifier,
        latlng:   [mLat, mLng],
        distance: step.distance,
      })
    }
  }

  return {
    coords,
    steps,
    distanceKm:  (route.distance / 1000).toFixed(1),
    durationMin: Math.ceil(route.duration / 60),
  }
}

// ── Turn arrow lookup ─────────────────────────────────────
const MODIFIER_ARROW = {
  left:          '↰',
  'sharp left':  '↰',
  right:         '↱',
  'sharp right': '↱',
  'slight left': '↖',
  'slight right':'↗',
  straight:      '↑',
  uturn:         '↩',
}

function makeStepIcon(step, total) {
  const isFirst = step.index === 1
  const isLast  = step.index === total
  const bg = isFirst ? '#22c55e' : isLast ? '#ef4444' : '#1C74E9'
  let symbol
  if (isFirst)       symbol = '▶'
  else if (isLast)   symbol = '⏹'
  else symbol = MODIFIER_ARROW[step.modifier?.toLowerCase()] || '↑'

  return L.divIcon({
    className: '',
    html: `<div style="
      background:${bg};color:#fff;
      width:28px;height:28px;border-radius:50%;
      display:flex;align-items:center;justify-content:center;
      font-size:13px;font-weight:800;
      border:2.5px solid #fff;
      box-shadow:0 2px 8px rgba(0,0,0,.4);
      cursor:pointer;line-height:1;
    ">${symbol}</div>`,
    iconSize: [28, 28], iconAnchor: [14, 14], popupAnchor: [0, -18],
  })
}

// ── RouteLayer: draws Polyline + step markers inside MapContainer ──
function RouteLayer({ from, to, onRouteFound }) {
  const map = useMap()
  const [routeCoords, setRouteCoords] = useState(null)
  const [steps, setSteps] = useState([])

  useEffect(() => {
    if (!from || !to) { setRouteCoords(null); setSteps([]); return }
    setRouteCoords(null); setSteps([])

    fetchOSRMRoute(from, to)
      .then(data => {
        setRouteCoords(data.coords)
        setSteps(data.steps)
        // Fit map to the route
        if (data.coords.length > 1) {
          map.fitBounds(L.latLngBounds(data.coords), { padding: [40, 40] })
        }
        if (onRouteFound) onRouteFound({
          distanceKm:  data.distanceKm,
          durationMin: data.durationMin,
          instructions: data.steps,
        })
      })
      .catch(err => {
        console.error('Route fetch failed', err)
        if (onRouteFound) onRouteFound(null)
      })
  }, [from?.[0], from?.[1], to?.[0], to?.[1]])

  const total = steps.length
  return (
    <>
      {/* Route polyline */}
      {routeCoords && (
        <Polyline
          positions={routeCoords}
          pathOptions={{ color: '#1C74E9', weight: 6, opacity: 0.9 }}
        />
      )}

      {/* Step markers at exact maneuver positions */}
      {steps.map(step => (
        <Marker
          key={step.index}
          position={step.latlng}
          icon={makeStepIcon(step, total)}
        >
          <Popup maxWidth={240}>
            <div style={{ fontSize: '0.83rem', lineHeight: 1.5 }}>
              <strong style={{ color: '#1C74E9' }}>
                Step {step.index}
                {step.distance > 0 && (
                  <span style={{ fontSize: '0.72rem', color: '#888', fontWeight: 400, marginLeft: 6 }}>
                    {step.distance < 1000
                      ? `${Math.round(step.distance)} m`
                      : `${(step.distance / 1000).toFixed(1)} km`}
                  </span>
                )}
              </strong><br />
              {step.text || '—'}
            </div>
          </Popup>
        </Marker>
      ))}
    </>
  )
}


// ════════════════════════════════════════════════════════
//  Main component
// ════════════════════════════════════════════════════════
export default function SavedPlaces() {
  const { sidebarOpen } = useOutletContext()

  // ── saved places data ─────────────────────────────────
  const [places,    setPlaces]    = useState([])
  const [loading,   setLoading]   = useState(true)
  const [error,     setError]     = useState('')
  const [catFilter, setCatFilter] = useState('all')

  // ── add pin state ─────────────────────────────────────
  const [selectedPin,  setSelectedPin]  = useState(null)
  const [pinAddress,   setPinAddress]   = useState('')
  const [resolving,    setResolving]    = useState(false)
  const [flyTarget,    setFlyTarget]    = useState(null)
  const [flyZoom,      setFlyZoom]      = useState(15)
  const [showPanel,    setShowPanel]    = useState(false)
  const [saveName,     setSaveName]     = useState('')
  const [saveCategory, setSaveCategory] = useState('Other')
  const [saving,       setSaving]       = useState(false)

  // ── search bar ────────────────────────────────────────
  const [searchQuery,   setSearchQuery]   = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [searching,     setSearching]     = useState(false)
  const [gpsLoading,    setGpsLoading]    = useState(false)
  const [focusedId,     setFocusedId]     = useState(null)

  // ── TRIP PLANNER ─────────────────────────────────────
  const [tripMode,    setTripMode]    = useState(false)
  const [tripFromId,  setTripFromId]  = useState('')
  const [tripToId,    setTripToId]    = useState('')
  const [tripRouteInfo, setTripRouteInfo] = useState(null)
  const [planningTrip,  setPlanningTrip]  = useState(false)

  // Direct map-click pins for trip (independent of saved places)
  const [mapClickFrom, setMapClickFrom] = useState(null)  // {lat,lng,label}
  const [mapClickTo,   setMapClickTo]   = useState(null)

  // Computed: from/to coords for OSRM
  // Priority: map-click coords > saved-place coords
  const tripFrom = tripFromId ? places.find(p => String(p.id) === String(tripFromId)) : null
  const tripTo   = tripToId   ? places.find(p => String(p.id) === String(tripToId))   : null
  const mapFrom  = mapClickFrom
    ? [mapClickFrom.lat, mapClickFrom.lng]
    : (tripFrom && tripFrom.latitude ? [parseFloat(tripFrom.latitude), parseFloat(tripFrom.longitude)] : null)
  const mapTo    = mapClickTo
    ? [mapClickTo.lat, mapClickTo.lng]
    : (tripTo && tripTo.latitude ? [parseFloat(tripTo.latitude), parseFloat(tripTo.longitude)] : null)

  // ── load data ─────────────────────────────────────────
  useEffect(() => { fetchPlaces() }, [])

  const fetchPlaces = async () => {
    setLoading(true); setError('')
    try { const r = await api.get('/user/saved-places'); setPlaces(r.data) }
    catch (err) { setError(err.response?.data?.error || 'Failed to load saved places.') }
    finally { setLoading(false) }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this saved place?')) return
    try {
      await api.delete(`/user/saved-places/${id}`)
      setPlaces(prev => prev.filter(p => p.id !== id))
      if (String(tripFromId) === String(id)) setTripFromId('')
      if (String(tripToId)   === String(id)) setTripToId('')
    } catch (err) { alert(err.response?.data?.error || 'Failed to delete.') }
  }

  // ── pin & save OR trip click ──────────────────────────
  const handleMapClick = useCallback(async ({ lat, lng }) => {
    if (tripMode) {
      // First click = From, second click = To
      if (!mapClickFrom) {
        reverseGeocode(lat, lng).then(addr => {
          setMapClickFrom({ lat, lng, label: addr.split(',')[0].trim() })
        }).catch(() => setMapClickFrom({ lat, lng, label: `${lat.toFixed(4)},${lng.toFixed(4)}` }))
      } else if (!mapClickTo) {
        reverseGeocode(lat, lng).then(addr => {
          setMapClickTo({ lat, lng, label: addr.split(',')[0].trim() })
          // Both set → auto-plan
          setPlanningTrip(true)
          setTripRouteInfo(null)
        }).catch(() => {
          setMapClickTo({ lat, lng, label: `${lat.toFixed(4)},${lng.toFixed(4)}` })
          setPlanningTrip(true)
          setTripRouteInfo(null)
        })
      } else {
        // Third click → reset and start over
        setMapClickFrom({ lat, lng, label: `${lat.toFixed(4)},${lng.toFixed(4)}` })
        setMapClickTo(null)
        setTripRouteInfo(null)
        setPlanningTrip(false)
        reverseGeocode(lat, lng).then(addr =>
          setMapClickFrom({ lat, lng, label: addr.split(',')[0].trim() })
        ).catch(() => {})
      }
      return
    }
    setSelectedPin({ lat, lng }); setShowPanel(true)
    setSaveName(''); setSaveCategory('Other'); setResolving(true)
    try {
      const addr = await reverseGeocode(lat, lng)
      setPinAddress(addr)
      setSaveName(addr.split(',')[0].trim().slice(0, 60))
    } catch { setPinAddress(`${lat.toFixed(5)}, ${lng.toFixed(5)}`) }
    finally { setResolving(false) }
  }, [tripMode, mapClickFrom, mapClickTo])

  const handleSearch = async (e) => {
    e.preventDefault(); if (!searchQuery.trim()) return
    setSearching(true); setSearchResults([])
    try { setSearchResults(await nominatimSearch(searchQuery)) }
    catch { setError('Search failed.') }
    finally { setSearching(false) }
  }

  const selectSearchResult = async (result) => {
    const lat = parseFloat(result.lat); const lng = parseFloat(result.lon)
    setSearchResults([]); setSearchQuery('')
    setFlyTarget([lat, lng]); setFlyZoom(16)
    await handleMapClick({ lat, lng })
  }

  const handleGPS = () => {
    if (!navigator.geolocation) { setError('Geolocation not supported.'); return }
    setGpsLoading(true); setError('')
    navigator.geolocation.getCurrentPosition(
      async ({ coords: { latitude, longitude } }) => {
        setGpsLoading(false); setFlyTarget([latitude, longitude]); setFlyZoom(16)
        await handleMapClick({ lat: latitude, lng: longitude })
      },
      (err) => {
        setGpsLoading(false)
        setError(err.code === 1 ? 'Location denied.' : err.code === 2 ? 'Location unavailable.' : 'Timed out.')
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    )
  }

  const handleSave = async (e) => {
    e.preventDefault(); if (!selectedPin || !saveName.trim()) return
    setSaving(true)
    try {
      const res = await api.post('/user/saved-places', { name: saveName.trim(), latitude: selectedPin.lat, longitude: selectedPin.lng, category: saveCategory })
      setPlaces(prev => [res.data, ...prev])
      setShowPanel(false); setSelectedPin(null); setPinAddress('')
    } catch (err) { alert(err.response?.data?.error || 'Failed to save.') }
    finally { setSaving(false) }
  }

  const cancelPin = () => { setSelectedPin(null); setPinAddress(''); setShowPanel(false) }

  // ── trip planner ──────────────────────────────────────
  const handlePlanTrip = () => {
    if (!mapFrom || !mapTo) return
    setPlanningTrip(true)
    setTripRouteInfo(null)
    const midLat = (mapFrom[0] + mapTo[0]) / 2
    const midLng = (mapFrom[1] + mapTo[1]) / 2
    setFlyTarget([midLat, midLng]); setFlyZoom(12)
  }

  const clearTrip = () => {
    setTripFromId(''); setTripToId('')
    setMapClickFrom(null); setMapClickTo(null)
    setTripRouteInfo(null); setPlanningTrip(false)
  }

  const swapTrip = () => {
    setTripFromId(tripToId); setTripToId(tripFromId)
    setMapClickFrom(mapClickTo); setMapClickTo(mapClickFrom)
    setTripRouteInfo(null); setPlanningTrip(false)
  }

  const filtered = catFilter === 'all' ? places : places.filter(p => p.category === catFilter)
  const CAIRO = [30.0444, 31.2357]

  return (
    <div className="home-layout">
      <Container fluid>
        <Row>
          <Col lg={2}><Sidebar sidebarOpen={sidebarOpen} /></Col>

          <Col lg={sidebarOpen ? 10 : 12} className={`main-col ${sidebarOpen ? 'main-col-with-sidebar' : 'full-width'}`}>
            <div className="main-content-area">

              {/* ── Header ── */}
              <div className="d-flex justify-content-between align-items-start flex-wrap gap-3 mb-2 animate__animated animate__fadeInDown">
                <div>
                  <h1 className="display-5 fw-bold gradient-text mb-1">Saved Places</h1>
                  <p className="text-secondary mb-0">
                    <FontAwesomeIcon icon={faInfoCircle} className="me-2" />
                    {tripMode ? (
                      <> 1️⃣ Click map to set 🟢 From • 2️⃣ Click again to set 🔴 To • Route draws automatically</>
                    ) : 'Click anywhere on the map to pin and save a location'}
                  </p>
                </div>
                <div className="d-flex align-items-center gap-2">
                  <Badge bg="primary" className="fs-6 px-3 py-2">{places.length} saved</Badge>
                  <Button
                    variant={tripMode ? 'danger' : 'success'}
                    size="sm"
                    className="px-3"
                    onClick={() => { setTripMode(!tripMode); clearTrip(); cancelPin() }}
                  >
                    <FontAwesomeIcon icon={tripMode ? faTimes : faRoute} className="me-2" />
                    {tripMode ? 'Exit Trip Mode' : 'Plan a Trip'}
                  </Button>
                </div>
              </div>

              {error && (
                <Alert variant="danger" className="mt-3 d-flex align-items-center gap-2" onClose={() => setError('')} dismissible>
                  <FontAwesomeIcon icon={faInfoCircle} /> {error}
                </Alert>
              )}

              <Row className="mt-4 g-4">

                {/* ── LEFT: Map ── */}
                <Col lg={8}>
                  {/* Card replaced with rs2-map-panel style */}
                  <div className="sp-live-map-card border-0 shadow-sm animate__animated animate__fadeInLeft">

                    {/* Live Route Map header */}
                    <div className="rs2-map-panel__header">
                      <span><FontAwesomeIcon icon={faMap} className="me-2 text-primary" />Live Route Map</span>
                      {tripMode && mapFrom && mapTo && (
                        <span className="rs2-map-live-badge">
                          <span className="rs2-live-dot" />OSRM Live
                        </span>
                      )}
                    </div>

                    <div className="p-3">
                      {/* Search + GPS (hidden in trip mode) */}
                      {!tripMode && (
                        <Form onSubmit={handleSearch} className="mb-3">
                          <InputGroup>
                            <Form.Control type="text" placeholder="Search a place in Egypt…"
                              value={searchQuery}
                              onChange={e => { setSearchQuery(e.target.value); setSearchResults([]) }}
                              autoComplete="off" />
                            <Button type="submit" variant="primary" disabled={searching}>
                              <FontAwesomeIcon icon={searching ? faSpinner : faSearch} spin={searching} />
                            </Button>
                            <Button variant="outline-secondary" onClick={handleGPS} disabled={gpsLoading} title="My location">
                              <FontAwesomeIcon icon={gpsLoading ? faSpinner : faCrosshairs} spin={gpsLoading} />
                            </Button>
                          </InputGroup>
                          {searchResults.length > 0 && (
                            <div className="sp-search-results shadow">
                              {searchResults.map((r, i) => (
                                <div key={i} className="sp-search-item" onClick={() => selectSearchResult(r)}>
                                  <FontAwesomeIcon icon={faMapMarkerAlt} className="me-2 text-primary" />
                                  <span className="small">{r.display_name}</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </Form>
                      )}

                      {/* Trip mode banner */}
                      {tripMode && (
                        <div className="sp-trip-banner mb-3">
                          <div className="d-flex align-items-center gap-2 flex-wrap">
                            <FontAwesomeIcon icon={faRoute} className="text-success" />
                            <strong>Trip Mode</strong>
                            <span className="text-muted">— click the map or use dropdowns on the right</span>
                          </div>
                          <div className="mt-2 d-flex gap-3 flex-wrap" style={{ fontSize: '0.82rem' }}>
                            <span>
                              🟢 <strong>From:</strong>{' '}
                              {mapClickFrom ? <span className="text-success fw-semibold">{mapClickFrom.label}</span> : <span className="text-muted">Click map 1st</span>}
                            </span>
                            <span>
                              🔴 <strong>To:</strong>{' '}
                              {mapClickTo ? <span className="text-danger fw-semibold">{mapClickTo.label}</span> : <span className="text-muted">{mapClickFrom ? 'Click map 2nd' : '—'}</span>}
                            </span>
                          </div>
                        </div>
                      )}

                      {/* Map hint */}
                      <div className="sp-map-hint mb-2 text-muted small d-flex align-items-center gap-2">
                        <FontAwesomeIcon icon={tripMode ? faRoute : faLocationArrow} className="text-primary" />
                        {tripMode
                          ? (!mapClickFrom ? '🟢 Click map to set starting point'
                            : !mapClickTo  ? '🔴 Click map to set destination'
                            : '✅ Route calculated! Click map again to reset')
                          : 'Click anywhere on the map to drop a pin'}
                      </div>

                      {/* Map container */}
                      <div style={{ height: '490px', borderRadius: '12px', overflow: 'hidden', position: 'relative', zIndex: 0 }}>
                        <MapContainer center={CAIRO} zoom={12} style={{ width: '100%', height: '100%' }} scrollWheelZoom>
                          <TileLayer
                            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                            maxZoom={19}
                          />

                          {flyTarget && <FlyTo target={flyTarget} zoom={flyZoom} />}
                          {/* MapClickHandler always active */}
                          <MapClickHandler onMapClick={handleMapClick} />

                          {/* New pin (add mode only) */}
                          {!tripMode && selectedPin && (
                            <Marker position={[selectedPin.lat, selectedPin.lng]} icon={selectedIcon}>
                              <Popup><strong>📍 New pin</strong><br /><small>{resolving ? 'Resolving…' : pinAddress}</small></Popup>
                            </Marker>
                          )}

                          {/* Trip map-click pins */}
                          {tripMode && mapClickFrom && (
                            <Marker position={[mapClickFrom.lat, mapClickFrom.lng]} icon={tripFromIcon}>
                              <Popup>🟢 <strong>From:</strong> {mapClickFrom.label}</Popup>
                            </Marker>
                          )}
                          {tripMode && mapClickTo && (
                            <Marker position={[mapClickTo.lat, mapClickTo.lng]} icon={tripToIcon}>
                              <Popup>🔴 <strong>To:</strong> {mapClickTo.label}</Popup>
                            </Marker>
                          )}

                          {/* Saved place markers */}
                          {filtered.map(place => {
                            if (!place.latitude || !place.longitude) return null
                            const cat = getCat(place.category)
                            let icon
                            if (tripMode && String(place.id) === String(tripFromId)) icon = tripFromIcon
                            else if (tripMode && String(place.id) === String(tripToId)) icon = tripToIcon
                            else icon = makePinIcon(focusedId === place.id ? '#FFD700' : cat.color)
                            return (
                              <Marker key={place.id}
                                position={[parseFloat(place.latitude), parseFloat(place.longitude)]}
                                icon={icon}>
                                <Popup>
                                  <strong>{place.name}</strong><br />
                                  <Badge style={{ background: cat.color, color: '#fff', fontSize: '0.7rem' }}>{place.category || 'Other'}</Badge>
                                  {tripMode ? (
                                    <div className="mt-2 d-flex gap-1">
                                      <button className="btn btn-outline-success btn-sm" onClick={() => { setTripFromId(String(place.id)); setMapClickFrom(null) }}>Set From</button>
                                      <button className="btn btn-outline-danger btn-sm" onClick={() => { setTripToId(String(place.id)); setMapClickTo(null) }}>Set To</button>
                                    </div>
                                  ) : (
                                    <><br /><button className="btn btn-outline-danger btn-sm mt-2" onClick={() => handleDelete(place.id)}>
                                      <FontAwesomeIcon icon={faTrash} className="me-1" />Delete
                                    </button></>
                                  )}
                                </Popup>
                              </Marker>
                            )
                          })}

                          {/* OSRM Route + Direction markers (RouteLayer handles both) */}
                          {tripMode && mapFrom && mapTo && (
                            <RouteLayer
                              from={mapFrom}
                              to={mapTo}
                              onRouteFound={(info) => { setTripRouteInfo(info); setPlanningTrip(false) }}
                            />
                          )}


                        </MapContainer>

                        {/* Placeholder when no trip active */}
                        {tripMode && !mapFrom && !mapTo && (
                          <div className="rs2-map-placeholder">
                            <FontAwesomeIcon icon={faRoute} className="rs2-map-placeholder__icon" />
                            <p>Click the map to set your From and To points</p>
                          </div>
                        )}
                      </div>

                      {/* Map legend (shown when route is active) */}
                      {tripMode && mapFrom && mapTo && (
                        <div className="rs2-map-legend mt-2">
                          <span className="rs2-map-legend__item"><span className="rs2-dot rs2-dot--green" />Start</span>
                          <span className="rs2-map-legend__item"><span className="rs2-dot rs2-dot--red" />End</span>
                          <span className="rs2-map-legend__item"><span className="rs2-dot rs2-dot--blue rs2-dot--line" />OSRM Route</span>
                        </div>
                      )}
                    </div>
                  </div>{/* /sp-live-map-card */}

                  {/* ── Save panel ── */}

                  {!tripMode && showPanel && selectedPin && (
                    <Card className="mt-3 border-0 shadow sp-save-panel animate__animated animate__slideInUp">
                      <Card.Body>
                        <div className="d-flex justify-content-between align-items-center mb-3">
                          <h6 className="mb-0 fw-bold"><FontAwesomeIcon icon={faMapMarkerAlt} className="me-2 text-danger" />Save this Location</h6>
                          <Button variant="link" size="sm" className="text-muted p-0" onClick={cancelPin}><FontAwesomeIcon icon={faTimes} /></Button>
                        </div>
                        <div className="sp-resolved-address mb-3">
                          <FontAwesomeIcon icon={faLocationArrow} className="me-2 text-primary" />
                          {resolving ? <><FontAwesomeIcon icon={faSpinner} spin className="me-1" />Resolving address…</> : <small className="text-muted">{pinAddress}</small>}
                        </div>
                        <Form onSubmit={handleSave}>
                          <Row className="g-2 align-items-end">
                            <Col sm={5}>
                              <Form.Label className="small fw-semibold mb-1">Place Name *</Form.Label>
                              <Form.Control type="text" placeholder="e.g. Home, Office…" value={saveName}
                                onChange={e => setSaveName(e.target.value)} required size="sm" />
                            </Col>
                            <Col sm={4}>
                              <Form.Label className="small fw-semibold mb-1">Category</Form.Label>
                              <Form.Select value={saveCategory} onChange={e => setSaveCategory(e.target.value)} size="sm">
                                {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                              </Form.Select>
                            </Col>
                            <Col sm={3} className="d-flex gap-2">
                              <Button type="submit" variant="success" size="sm" className="flex-fill" disabled={saving}>
                                {saving ? <FontAwesomeIcon icon={faSpinner} spin /> : <><FontAwesomeIcon icon={faCheck} className="me-1" />Save</>}
                              </Button>
                              <Button variant="outline-secondary" size="sm" onClick={cancelPin}>Cancel</Button>
                            </Col>
                          </Row>
                          <div className="mt-2 text-muted" style={{ fontSize: '0.75rem' }}>
                            <FontAwesomeIcon icon={faMapMarkerAlt} className="me-1" />{selectedPin.lat.toFixed(6)}, {selectedPin.lng.toFixed(6)}
                          </div>
                        </Form>
                      </Card.Body>
                    </Card>
                  )}

                  {/* ── Trip Route Result ── */}
                  {tripMode && tripRouteInfo && (
                    <Card className="mt-3 border-0 shadow-sm sp-trip-result animate__animated animate__fadeInUp">
                      <Card.Body>
                        <div className="d-flex justify-content-between align-items-center mb-3">
                          <h6 className="mb-0 fw-bold text-primary">
                            <FontAwesomeIcon icon={faRoute} className="me-2" />Trip Summary
                          </h6>
                          <button className="sp-delete-btn" onClick={clearTrip}><FontAwesomeIcon icon={faTimes} /></button>
                        </div>

                        {/* From → To */}
                        <div className="sp-trip-route-label mb-3">
                          <span className="sp-trip-point sp-trip-point--from">
                            <FontAwesomeIcon icon={faMapMarkerAlt} className="me-1" />
                            {tripFrom?.name}
                          </span>
                          <FontAwesomeIcon icon={faArrowRight} className="mx-2 text-muted" />
                          <span className="sp-trip-point sp-trip-point--to">
                            <FontAwesomeIcon icon={faMapMarkerAlt} className="me-1" />
                            {tripTo?.name}
                          </span>
                        </div>

                        {/* Stats */}
                        <div className="sp-trip-stats">
                          <div className="sp-trip-stat">
                            <FontAwesomeIcon icon={faClock} className="me-1 text-primary" />
                            <strong>{tripRouteInfo.durationMin} min</strong>
                            <small className="text-muted ms-1">estimated</small>
                          </div>
                          <div className="sp-trip-stat">
                            <FontAwesomeIcon icon={faRoad} className="me-1 text-success" />
                            <strong>{tripRouteInfo.distanceKm} km</strong>
                            <small className="text-muted ms-1">by road</small>
                          </div>
                        </div>

                        {/* Turn-by-turn instructions */}
                        {tripRouteInfo.instructions?.length > 0 && (
                          <div className="sp-trip-instructions mt-3">
                            <small className="fw-semibold text-muted d-block mb-2">Turn-by-turn directions:</small>
                            {tripRouteInfo.instructions.map((step, i) => (
                              <div key={i} className="sp-trip-step">
                                <div className="sp-step-num">{i + 1}</div>
                                <div className="sp-step-text small">{step.text}</div>
                              </div>
                            ))}
                          </div>
                        )}
                      </Card.Body>
                    </Card>
                  )}
                </Col>

                {/* ── RIGHT: Places list + Trip Planner ── */}
                <Col lg={4}>

                  {/* Trip planner (visible in trip mode) */}
                  {tripMode && (
                    <Card className="border-0 shadow-sm mb-3 sp-trip-panel animate__animated animate__fadeInRight">
                      <Card.Header className="bg-success text-white fw-semibold py-2 px-3">
                        <FontAwesomeIcon icon={faRoute} className="me-2" />Plan Your Trip
                      </Card.Header>
                      <Card.Body className="p-3">

                        {/* Map-click status */}
                        <div className="sp-trip-click-status mb-3">
                          <div className="small fw-semibold text-muted mb-1">Via map clicks:</div>
                          <div className="d-flex gap-2 flex-wrap">
                            <span className={`sp-trip-click-tag ${mapClickFrom ? 'sp-trip-click-tag--set' : ''}`}>
                              🟢 {mapClickFrom ? mapClickFrom.label : 'Not set'}
                            </span>
                            <span className={`sp-trip-click-tag ${mapClickTo ? 'sp-trip-click-tag--set sp-trip-click-tag--to' : ''}`}>
                              🔴 {mapClickTo ? mapClickTo.label : 'Not set'}
                            </span>
                          </div>
                          {(mapClickFrom || mapClickTo) && (
                            <button className="btn btn-link btn-sm p-0 mt-1 text-muted" onClick={() => { setMapClickFrom(null); setMapClickTo(null); setTripRouteInfo(null); setPlanningTrip(false) }}>
                              Clear map pins
                            </button>
                          )}
                        </div>

                        <div className="sp-trip-divider">or via saved places</div>

                        <div className="mb-3">
                          <label className="small fw-semibold mb-1 d-block text-success">
                            🟢 From (Start)
                          </label>
                          <Form.Select size="sm" value={tripFromId}
                            onChange={e => { setTripFromId(e.target.value); setMapClickFrom(null); setTripRouteInfo(null); setPlanningTrip(false) }}>
                            <option value="">— Select a saved place —</option>
                            {places.filter(p => p.latitude && p.longitude).map(p => (
                              <option key={p.id} value={String(p.id)} disabled={String(p.id) === String(tripToId)}>
                                {p.name} ({p.category || 'Other'})
                              </option>
                            ))}
                          </Form.Select>
                        </div>

                        {/* Swap */}
                        <div className="text-center mb-3">
                          <button className="sp-trip-swap-btn" onClick={swapTrip} title="Swap From/To">
                            <FontAwesomeIcon icon={faExchangeAlt} />
                          </button>
                        </div>

                        <div className="mb-3">
                          <label className="small fw-semibold mb-1 d-block text-danger">
                            🔴 To (Destination)
                          </label>
                          <Form.Select size="sm" value={tripToId}
                            onChange={e => { setTripToId(e.target.value); setMapClickTo(null); setTripRouteInfo(null); setPlanningTrip(false) }}>
                            <option value="">— Select a saved place —</option>
                            {places.filter(p => p.latitude && p.longitude).map(p => (
                              <option key={p.id} value={String(p.id)} disabled={String(p.id) === String(tripFromId)}>
                                {p.name} ({p.category || 'Other'})
                              </option>
                            ))}
                          </Form.Select>
                        </div>

                        <Button
                          variant="success"
                          className="w-100 fw-semibold"
                          disabled={!mapFrom || !mapTo}
                          onClick={handlePlanTrip}

                        >
                          <FontAwesomeIcon icon={faPlay} className="me-2" />
                          Plan Trip
                        </Button>

                        {tripFromId && tripToId && tripFromId === tripToId && (
                          <p className="text-danger small mt-2 mb-0 text-center">Start and destination must be different.</p>
                        )}

                        {planningTrip && (
                          <div className="text-center mt-3">
                            <Spinner animation="border" size="sm" variant="success" />
                            <small className="ms-2 text-muted">Calculating OSRM route…</small>
                          </div>
                        )}
                      </Card.Body>
                    </Card>
                  )}

                  {/* Category filter */}
                  <Card className="border-0 shadow-sm mb-3 animate__animated animate__fadeInRight">
                    <Card.Body className="py-2 px-3">
                      <div className="d-flex flex-wrap gap-2 align-items-center">
                        <small className="fw-semibold text-secondary me-1">Filter:</small>
                        <button className={`sp-cat-btn ${catFilter === 'all' ? 'sp-cat-btn--active' : ''}`} onClick={() => setCatFilter('all')}>All</button>
                        {CATEGORIES.map(c => (
                          <button key={c.value}
                            className={`sp-cat-btn ${catFilter === c.value ? 'sp-cat-btn--active' : ''}`}
                            style={catFilter === c.value ? { background: c.color, color: '#fff', borderColor: c.color } : {}}
                            onClick={() => setCatFilter(catFilter === c.value ? 'all' : c.value)}>
                            <FontAwesomeIcon icon={c.icon} className="me-1" />{c.label}
                          </button>
                        ))}
                      </div>
                    </Card.Body>
                  </Card>

                  {/* Loading */}
                  {loading && (<div className="text-center py-5"><Spinner animation="border" variant="primary" /><p className="mt-3 text-muted small">Loading saved places…</p></div>)}

                  {/* Place cards */}
                  {!loading && (
                    <div className="sp-cards-scroll animate__animated animate__fadeInRight animate__delay-1s">
                      {filtered.length === 0 && (
                        <Card className="border-0 shadow-sm text-center py-5">
                          <Card.Body>
                            <div style={{ fontSize: '3rem', opacity: 0.4 }}><FontAwesomeIcon icon={faMapMarkerAlt} /></div>
                            <h6 className="mt-3 text-muted">No places yet</h6>
                            <p className="text-muted small">Click the map to add your first place</p>
                          </Card.Body>
                        </Card>
                      )}
                      {filtered.map(place => {
                        const cat = getCat(place.category)
                        const isFrom = tripMode && String(place.id) === String(tripFromId)
                        const isTo   = tripMode && String(place.id) === String(tripToId)
                        return (
                          <Card key={place.id}
                            className={`border-0 shadow-sm mb-3 sp-place-card ${focusedId === place.id ? 'sp-place-card--focused' : ''} ${isFrom ? 'sp-place-card--from' : ''} ${isTo ? 'sp-place-card--to' : ''}`}
                            style={{ cursor: 'pointer' }}
                            onClick={() => {
                              setFocusedId(focusedId === place.id ? null : place.id)
                              setFlyTarget([parseFloat(place.latitude), parseFloat(place.longitude)]); setFlyZoom(15)
                            }}>
                            <Card.Body className="py-3 px-3">
                              <div className="d-flex align-items-start gap-3">
                                <div className="sp-place-icon" style={{ background: cat.bg, color: cat.color }}>
                                  <FontAwesomeIcon icon={cat.icon} />
                                </div>
                                <div className="flex-grow-1 min-width-0">
                                  <div className="fw-semibold text-truncate">{place.name}</div>
                                  <div className="d-flex gap-1 mb-1 flex-wrap">
                                    <Badge style={{ background: cat.bg, color: cat.color, fontSize: '0.68rem', fontWeight: 600 }}>{place.category || 'Other'}</Badge>
                                    {isFrom && <Badge bg="success" style={{ fontSize: '0.68rem' }}>FROM</Badge>}
                                    {isTo   && <Badge bg="danger"  style={{ fontSize: '0.68rem' }}>TO</Badge>}
                                  </div>
                                  <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                                    📍 {parseFloat(place.latitude).toFixed(4)}, {parseFloat(place.longitude).toFixed(4)}
                                  </div>
                                </div>
                                {tripMode ? (
                                  <div className="d-flex flex-column gap-1">
                                    <button className="sp-trip-set-btn sp-trip-set-btn--from"
                                      title="Set as From"
                                      onClick={e => { e.stopPropagation(); setTripFromId(String(place.id)); setTripRouteInfo(null); setPlanningTrip(false) }}>
                                      🟢
                                    </button>
                                    <button className="sp-trip-set-btn sp-trip-set-btn--to"
                                      title="Set as To"
                                      onClick={e => { e.stopPropagation(); setTripToId(String(place.id)); setTripRouteInfo(null); setPlanningTrip(false) }}>
                                      🔴
                                    </button>
                                  </div>
                                ) : (
                                  <button className="sp-delete-btn" title="Delete"
                                    onClick={e => { e.stopPropagation(); handleDelete(place.id) }}>
                                    <FontAwesomeIcon icon={faTrash} />
                                  </button>
                                )}
                              </div>
                            </Card.Body>
                          </Card>
                        )
                      })}
                    </div>
                  )}
                </Col>
              </Row>
            </div>
          </Col>
        </Row>
      </Container>
    </div>
  )
}
