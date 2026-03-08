import { useState, useEffect, useRef } from 'react'
import { Container, Row, Col, Form, Button, Alert, Badge, Spinner } from 'react-bootstrap'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faMapMarkerAlt, faBullseye, faSearch, faExchangeAlt,
  faBan, faLightbulb, faInfoCircle, faSpinner, faHistory,
  faClock, faMoneyBillWave, faSyncAlt, faRoute,
  faSubway, faBus, faShuttleVan,
  faStar, faThumbsUp, faLeaf,
  faChevronDown, faChevronUp, faArrowRight, faMap,
  faCrosshairs, faWalking
} from '@fortawesome/free-solid-svg-icons'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet-routing-machine'
import { useOutletContext } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import api from '../api'
import './RouteSearch.css'

// ── Fix default Leaflet icon ──────────────────────────────
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

// ── Custom coloured pin ───────────────────────────────────
function makePin(color) {
  return L.divIcon({
    className: '',
    html: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 32" width="26" height="34">
      <path d="M12 0C7.58 0 4 3.58 4 8c0 7 8 20 8 20s8-13 8-20c0-4.42-3.58-8-8-8z"
        fill="${color}" stroke="white" stroke-width="1.5"/>
      <circle cx="12" cy="8" r="3.5" fill="white" opacity="0.9"/>
    </svg>`,
    iconSize: [26, 34], iconAnchor: [13, 34], popupAnchor: [0, -34],
  })
}

const pinGreen = makePin('#22c55e')
const pinRed   = makePin('#ef4444')

// ── Nominatim ─────────────────────────────────────────────
async function nominatimSuggest(q) {
  try {
    const r = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&countrycodes=eg&format=json&limit=5`, { headers: { 'Accept-Language': 'en' } })
    return (await r.json()).map(d => ({ label: d.display_name, lat: parseFloat(d.lat), lon: parseFloat(d.lon) }))
  } catch { return [] }
}

async function geocode(q) {
  try {
    const r = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&countrycodes=eg&format=json&limit=1`, { headers: { 'Accept-Language': 'en' } })
    const d = await r.json()
    if (!d.length) return null
    return { lat: parseFloat(d[0].lat), lon: parseFloat(d[0].lon) }
  } catch { return null }
}

// ── OSRM Routing Machine (inside MapContainer) ────────────
function RoutingMachine({ from, to }) {
  const map = useMap()
  const ref = useRef(null)

  useEffect(() => {
    if (!from || !to) return
    if (ref.current) { ref.current.remove(); ref.current = null }

    const ctrl = L.Routing.control({
      waypoints: [L.latLng(from[0], from[1]), L.latLng(to[0], to[1])],
      router: L.Routing.osrmv1({ serviceUrl: 'https://router.project-osrm.org/route/v1' }),
      lineOptions: {
        styles: [{ color: '#1C74E9', weight: 5, opacity: 0.9 }],
        extendToWaypoints: true, missingRouteTolerance: 0,
      },
      show: false, addWaypoints: false,
      fitSelectedRoutes: true, showAlternatives: false,
      createMarker: () => null,           // we place our own markers
    })
    ctrl.addTo(map)
    ref.current = ctrl
    return () => { if (ref.current) { ref.current.remove(); ref.current = null } }
  }, [from, to])

  return null
}

// ── AutocompleteInput ─────────────────────────────────────
function AcInput({ id, placeholder, value, onChange, onSelect, color, icon }) {
  const [suggestions, setSuggestions] = useState([])
  const [loading,     setLoading]     = useState(false)
  const timerRef = useRef(null)

  const handleChange = (e) => {
    const v = e.target.value
    onChange(v)
    clearTimeout(timerRef.current)
    if (v.length < 3) { setSuggestions([]); return }
    setLoading(true)
    timerRef.current = setTimeout(async () => {
      const s = await nominatimSuggest(v)
      setSuggestions(s)
      setLoading(false)
    }, 380)
  }

  const pick = (item) => {
    onChange(item.label)
    onSelect(item)           // pass {lat, lon} up
    setSuggestions([])
  }

  return (
    <div className="rs2-autocomplete">
      <div className="rs2-input-wrap">
        <span className="rs2-input-icon" style={{ color }}><FontAwesomeIcon icon={icon} /></span>
        <input id={id} type="text" className="rs2-input form-control"
          placeholder={placeholder} value={value}
          onChange={handleChange} autoComplete="off" />
        {loading && <span className="rs2-input-spin"><FontAwesomeIcon icon={faSpinner} spin /></span>}
      </div>
      {suggestions.length > 0 && (
        <ul className="rs2-suggestions">
          {suggestions.map((s, i) => (
            <li key={i} onClick={() => pick(s)}>
              <FontAwesomeIcon icon={faMapMarkerAlt} className="me-2 text-primary" />
              <span className="rs2-sug-text">{s.label}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

// ── Transport config ──────────────────────────────────────
const modeIcon = { metro: faSubway, bus: faBus, microbus: faShuttleVan }
const rankCfg  = {
  fastest:  { label: 'Fastest',  icon: faStar,    color: '#1C74E9', bg: '#e8f1fd' },
  balanced: { label: 'Balanced', icon: faThumbsUp, color: '#3C9C5C', bg: '#e8f5ee' },
  cheapest: { label: 'Cheapest', icon: faLeaf,     color: '#C37507', bg: '#fdf3e3' },
}

// ── Route card ────────────────────────────────────────────
function RouteCard({ route, active, onClick }) {
  const [expanded, setExpanded] = useState(false)
  const cfg = rankCfg[route.rank] || rankCfg.balanced

  return (
    <div
      className={`rs2-card rs2-card--${route.rank} ${active ? 'rs2-card--active' : ''}`}
      onClick={onClick}
    >
      {/* header */}
      <div className="rs2-card__header">
        <div className="rs2-card__badge" style={{ background: cfg.color }}>
          <FontAwesomeIcon icon={cfg.icon} className="me-1" />{cfg.label}
        </div>
        <div className="rs2-card__stats">
          <span className="rs2-stat"><FontAwesomeIcon icon={faClock} className="me-1" />{route.durationMin} min</span>
          <span className="rs2-stat"><FontAwesomeIcon icon={faMoneyBillWave} className="me-1" />{route.costEGP} EGP</span>
          <span className="rs2-stat"><FontAwesomeIcon icon={faSyncAlt} className="me-1" />{route.transfers} transfer{route.transfers !== 1 ? 's' : ''}</span>
        </div>
        <div className="rs2-card__modes">
          {(route.modes || []).map((m, i) => (
            <span key={i} className={`rs2-mode rs2-mode--${m}`}>
              <FontAwesomeIcon icon={modeIcon[m] || faBus} className="me-1" />
              {m.charAt(0).toUpperCase() + m.slice(1)}
            </span>
          ))}
        </div>
      </div>

      {/* flow */}
      <div className="rs2-card__flow">
        <span className="rs2-flow__stop">{route.origin}</span>
        {(route.steps || []).filter(s => s.type === 'transfer').map((s, i) => (
          <span key={i} className="rs2-flow__mid">
            <FontAwesomeIcon icon={faArrowRight} className="rs2-flow__arrow" />
            <span className="rs2-flow__transfer">{s.at}</span>
          </span>
        ))}
        <FontAwesomeIcon icon={faArrowRight} className="rs2-flow__arrow" />
        <span className="rs2-flow__stop rs2-flow__stop--dest">{route.destination}</span>
      </div>

      {/* expand */}
      <div className="rs2-card__actions">
        <button className="rs2-expand-btn"
          onClick={e => { e.stopPropagation(); setExpanded(!expanded) }}>
          {expanded ? 'Hide steps' : 'Show step-by-step'}
          <FontAwesomeIcon icon={expanded ? faChevronUp : faChevronDown} className="ms-2" />
        </button>
        {active && (
          <span className="rs2-active-tag"><FontAwesomeIcon icon={faMap} className="me-1" />On map</span>
        )}
      </div>

      {expanded && (
        <div className="rs2-steps">
          {(route.steps || []).map((step, i) => (
            <div key={i} className={`rs2-step rs2-step--${step.type}`}>
              <div className="rs2-step__dot" />
              <div className="rs2-step__body">
                <div className="rs2-step__instruction">{step.instruction}</div>
                {step.vehicle && (
                  <div className="rs2-step__meta">
                    <Badge style={{ background: step.type === 'metro' ? '#1C74E9' : step.type === 'bus' ? '#3C9C5C' : '#C37507', color: '#fff', fontSize: '0.7rem' }}>
                      {step.vehicle}
                    </Badge>
                    {step.line   && <span className="text-muted"> · {step.line}</span>}
                    {step.stops  && <span className="text-muted"> · {step.stops} stops</span>}
                    {step.durationMin && <span className="text-muted"> · {step.durationMin} min</span>}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ════════════════════════════════════════════════════════
//  Main page
// ════════════════════════════════════════════════════════
function RouteSearch() {
  const { sidebarOpen } = useOutletContext()

  // form
  const [startLabel, setStartLabel] = useState('')
  const [destLabel,  setDestLabel]  = useState('')
  const [startCoord, setStartCoord] = useState(null)   // {lat, lon}
  const [destCoord,  setDestCoord]  = useState(null)

  // results
  const [results,     setResults]     = useState(null)
  const [loading,     setLoading]     = useState(false)
  const [error,       setError]       = useState('')
  const [activeRoute, setActiveRoute] = useState(0)    // index of card shown on map
  const [recentSearches, setRecentSearches] = useState([])

  // map
  const [mapFrom, setMapFrom] = useState(null)   // [lat, lon] OSRM from
  const [mapTo,   setMapTo]   = useState(null)

  // load recent when logged in
  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) return
    api.get('/data/recent-searches').then(r => setRecentSearches(r.data.slice(0, 6))).catch(() => {})
  }, [])

  // When results arrive, auto-geocode both ends → feed map
  useEffect(() => {
    if (!results) { setMapFrom(null); setMapTo(null); return }
    const first = results[0]
    if (!first) return

    // If we already have coords from the Nominatim autocomplete, use them
    const fromCoord = startCoord || null
    const toCoord   = destCoord  || null

    const resolveMap = async () => {
      const f = fromCoord || await geocode(first.origin)
      const t = toCoord   || await geocode(first.destination)
      if (f) setMapFrom([f.lat, f.lon])
      if (t) setMapTo([t.lat, t.lon])
    }
    resolveMap()
  }, [results])

  const handleSwap = () => {
    setStartLabel(destLabel);  setDestLabel(startLabel)
    setStartCoord(destCoord);  setDestCoord(startCoord)
    setResults(null); setError('')
    setMapFrom(mapTo); setMapTo(mapFrom)
  }

  const handleSearch = async (e) => {
    e.preventDefault()
    setError(''); setResults(null); setActiveRoute(0)

    const origin = startLabel.trim()
    const dest   = destLabel.trim()
    if (!origin) { setError('Please enter a starting location.'); return }
    if (!dest)   { setError('Please enter a destination.'); return }
    if (origin.toLowerCase() === dest.toLowerCase()) { setError('Start and destination cannot be the same.'); return }

    setLoading(true)
    try {
      const token = localStorage.getItem('token')
      let routes
      if (token) {
        const res = await api.post('/data/search', { origin, destination: dest })
        routes = res.data
        api.get('/data/recent-searches').then(r => setRecentSearches(r.data.slice(0, 6))).catch(() => {})
      } else {
        // Rich guest mock
        await new Promise(r => setTimeout(r, 800))
        routes = [
          { id:1, rank:'fastest',  durationMin:28, costEGP:14, transfers:1, modes:['metro','bus'],
            origin, destination: dest,
            steps:[
              {type:'depart',  from:origin,        instruction:`Start at ${origin}`},
              {type:'metro',   from:origin,         to:'Tahrir Square', vehicle:'Metro Line 2', line:'Line 2 — Shobra ↔ El-Mounib', instruction:'Board Metro Line 2 towards Shobra', stops:3, durationMin:10},
              {type:'transfer',at:'Tahrir Square',  from:'Tahrir Metro', to:'Tahrir Bus Stop', instruction:'Walk ~2 min to bus stop'},
              {type:'bus',     from:'Tahrir Square',to:dest,             vehicle:'Bus 80',       line:'Route 80 — Tahrir ↔ destination', instruction:`Take Bus 80 to ${dest}`, stops:7, durationMin:18},
              {type:'arrive',  to:dest,             instruction:`Arrive at ${dest}`},
            ],
          },
          { id:2, rank:'balanced', durationMin:35, costEGP:9, transfers:1, modes:['metro','microbus'],
            origin, destination: dest,
            steps:[
              {type:'depart',   from:origin,       instruction:`Start at ${origin}`},
              {type:'metro',    from:origin,        to:'Heliopolis', vehicle:'Metro Line 1', line:'Line 1 — Helwan ↔ New El-Marg', instruction:'Board Metro Line 1', stops:6, durationMin:18},
              {type:'transfer', at:'Heliopolis',    from:'Heliopolis Metro', to:'Microbus Terminal', instruction:'Walk 4 min to microbus terminal'},
              {type:'microbus', from:'Heliopolis',  to:dest, vehicle:'Microbus 901', line:'Route 901', instruction:`Take Microbus 901 to ${dest}`, stops:4, durationMin:17},
              {type:'arrive',   to:dest,            instruction:`Arrive at ${dest}`},
            ],
          },
          { id:3, rank:'cheapest', durationMin:50, costEGP:6, transfers:0, modes:['bus'],
            origin, destination: dest,
            steps:[
              {type:'depart', from:origin, instruction:`Start at ${origin}`},
              {type:'bus',    from:origin, to:dest, vehicle:'Bus 360', line:'Route 360 — Direct', instruction:`Take direct Bus 360 to ${dest}`, stops:19, durationMin:50},
              {type:'arrive', to:dest,    instruction:`Arrive at ${dest}`},
            ],
          },
        ]
      }
      setResults(routes)
    } catch (err) {
      setError(err.response?.data?.error || 'Search failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const CAIRO = [30.0444, 31.2357]

  return (
    <div className="home-layout">
      <Container fluid>
        <Row>
          <Col lg={2}><Sidebar sidebarOpen={sidebarOpen} /></Col>

          <Col lg={sidebarOpen ? 10 : 12} className={`main-col ${sidebarOpen ? 'main-col-with-sidebar' : 'full-width'}`}>
            <div className="rs2-page">

              {/* ── Hero ─────────────────────────────── */}
              <div className="rs2-hero animate__animated animate__fadeIn">
                <h1 className="rs2-hero__title animate__animated animate__fadeInDown">
                  <FontAwesomeIcon icon={faRoute} className="me-2" />Find Your Route
                </h1>
                <p className="rs2-hero__sub animate__animated animate__fadeInUp">
                  Search Cairo's Metro, Bus &amp; Microbus network — ranked routes + live map.
                </p>
              </div>

              {/* ── Two-column body ───────────────────── */}
              <div className="rs2-layout">

                {/* LEFT: search + cards */}
                <div className="rs2-left">

                  {/* Search box */}
                  <div className="rs2-search-box animate__animated animate__fadeInUp">
                    {error && (
                      <Alert variant="danger" className="mb-3 d-flex align-items-center gap-2 animate__animated animate__headShake"
                        onClose={() => setError('')} dismissible>
                        <FontAwesomeIcon icon={faInfoCircle} /> {error}
                      </Alert>
                    )}

                    <Form onSubmit={handleSearch}>
                      <div className="rs2-search-row">
                        <div className="rs2-search-field">
                          <AcInput
                            id="startLocation"
                            placeholder="Starting point (e.g. Dokki Station)"
                            value={startLabel}
                            onChange={v => { setStartLabel(v); setStartCoord(null); setResults(null) }}
                            onSelect={item => { setStartLabel(item.label); setStartCoord(item) }}
                            color="#1C74E9" icon={faBullseye}
                          />
                        </div>

                        <button type="button" className="rs2-swap-btn" onClick={handleSwap} title="Swap">
                          <FontAwesomeIcon icon={faExchangeAlt} />
                        </button>

                        <div className="rs2-search-field">
                          <AcInput
                            id="destination"
                            placeholder="Destination (e.g. Nasr City)"
                            value={destLabel}
                            onChange={v => { setDestLabel(v); setDestCoord(null); setResults(null) }}
                            onSelect={item => { setDestLabel(item.label); setDestCoord(item) }}
                            color="#ef4444" icon={faMapMarkerAlt}
                          />
                        </div>

                        <Button type="submit" className="rs2-search-btn" disabled={loading}>
                          {loading
                            ? <FontAwesomeIcon icon={faSpinner} spin />
                            : <><FontAwesomeIcon icon={faSearch} className="me-2" />Search</>}
                        </Button>
                      </div>
                    </Form>

                    <div className="rs2-tips">
                      <FontAwesomeIcon icon={faLightbulb} className="me-1 text-warning" />
                      <small>Try:&nbsp;
                        <em className="rs2-tip" onClick={() => { setStartLabel('Dokki Station'); setStartCoord(null); setDestLabel('Nasr City'); setDestCoord(null) }}>Dokki → Nasr City</em>
                        &nbsp;·&nbsp;
                        <em className="rs2-tip" onClick={() => { setStartLabel('Maadi'); setStartCoord(null); setDestLabel('Cairo University'); setDestCoord(null) }}>Maadi → Cairo University</em>
                      </small>
                    </div>

                    {recentSearches.length > 0 && (
                      <div className="rs2-recent">
                        <small className="text-muted"><FontAwesomeIcon icon={faHistory} className="me-1" />Recent:</small>
                        <div className="rs2-recent__list">
                          {recentSearches.map((s, i) => (
                            <button key={i} className="rs2-recent__pill"
                              onClick={() => { setStartLabel(s.origin); setDestLabel(s.destination); setStartCoord(null); setDestCoord(null) }}>
                              {s.origin} → {s.destination}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Loading */}
                  {loading && (
                    <div className="rs2-loading animate__animated animate__fadeIn">
                      <div className="rs2-loading__dots"><span/><span/><span/></div>
                      <p className="mt-3 text-muted">Finding the best routes for you…</p>
                    </div>
                  )}

                  {/* Results */}
                  {results && !loading && (
                    <div className="rs2-results animate__animated animate__fadeIn">
                      <div className="rs2-results__header">
                        <div>
                          <h2 className="rs2-results__title">{results.length} Routes Found</h2>
                          <p className="rs2-results__sub">
                            <strong>{startLabel}</strong>
                            <FontAwesomeIcon icon={faArrowRight} className="mx-2 text-muted" style={{fontSize:'0.75rem'}} />
                            <strong>{destLabel}</strong>
                          </p>
                        </div>
                        <div className="rs2-results__legend">
                          <span className="rs2-legend rs2-legend--fastest">⚡ Fastest</span>
                          <span className="rs2-legend rs2-legend--balanced">⚖️ Balanced</span>
                          <span className="rs2-legend rs2-legend--cheapest">💰 Cheapest</span>
                        </div>
                      </div>

                      <p className="text-muted small mb-3">
                        <FontAwesomeIcon icon={faMap} className="me-1 text-primary" />
                        Click a route card to highlight it on the map
                      </p>

                      <div className="rs2-card-list">
                        {results.map((route, i) => (
                          <div key={i} style={{ animationDelay: `${i * 0.1}s` }} className="animate__animated animate__fadeInUp">
                            <RouteCard
                              route={route}
                              active={activeRoute === i}
                              onClick={() => setActiveRoute(i)}
                            />
                          </div>
                        ))}
                      </div>

                      <div className="rs2-disclaimer">
                        <FontAwesomeIcon icon={faInfoCircle} className="me-2 text-primary" />
                        Travel times and fares are approximate.
                        {!localStorage.getItem('token') && (
                          <span className="ms-2 text-warning fw-semibold">Login to save searches.</span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Empty */}
                  {results && results.length === 0 && !loading && (
                    <div className="rs2-empty animate__animated animate__zoomIn">
                      <FontAwesomeIcon icon={faBan} className="rs2-empty__icon" />
                      <h3>No Routes Found</h3>
                      <p>No public transport route found between these locations.</p>
                      <Button variant="primary" onClick={() => setResults(null)}>Try Again</Button>
                    </div>
                  )}
                </div>

                {/* RIGHT: sticky map */}
                <div className="rs2-right">
                  <div className="rs2-map-panel">
                    <div className="rs2-map-panel__header">
                      <span><FontAwesomeIcon icon={faMap} className="me-2 text-primary" />Live Route Map</span>
                      {mapFrom && mapTo && (
                        <span className="rs2-map-live-badge">
                          <span className="rs2-live-dot" />OSRM Live
                        </span>
                      )}
                    </div>

                    <div className="rs2-map-container" style={{ position: 'relative', zIndex: 0 }}>
                      <MapContainer
                        center={CAIRO}
                        zoom={11}
                        style={{ width: '100%', height: '100%' }}
                        scrollWheelZoom
                      >
                        <TileLayer
                          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                          maxZoom={19}
                        />

                        {/* Start marker */}
                        {mapFrom && (
                          <Marker position={mapFrom} icon={pinGreen}>
                            <Popup><strong>🟢 {startLabel.split(',')[0]}</strong><br/><small>Starting point</small></Popup>
                          </Marker>
                        )}

                        {/* End marker */}
                        {mapTo && (
                          <Marker position={mapTo} icon={pinRed}>
                            <Popup><strong>🔴 {destLabel.split(',')[0]}</strong><br/><small>Destination</small></Popup>
                          </Marker>
                        )}

                        {/* OSRM Route */}
                        {mapFrom && mapTo && <RoutingMachine from={mapFrom} to={mapTo} />}
                      </MapContainer>

                      {/* Placeholder when no search yet */}
                      {!mapFrom && !mapTo && !loading && (
                        <div className="rs2-map-placeholder">
                          <FontAwesomeIcon icon={faRoute} className="rs2-map-placeholder__icon" />
                          <p>Search a route to see it on the map</p>
                        </div>
                      )}

                      {/* Loading overlay */}
                      {loading && (
                        <div className="rs2-map-overlay">
                          <Spinner animation="border" variant="primary" />
                          <p className="mt-2 text-muted small">Geocoding route…</p>
                        </div>
                      )}
                    </div>

                    {/* Map legend */}
                    {mapFrom && mapTo && (
                      <div className="rs2-map-legend">
                        <span className="rs2-map-legend__item"><span className="rs2-dot rs2-dot--green"/>Start</span>
                        <span className="rs2-map-legend__item"><span className="rs2-dot rs2-dot--red"/>End</span>
                        <span className="rs2-map-legend__item"><span className="rs2-dot rs2-dot--blue rs2-dot--line"/>OSRM Route</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </Col>
        </Row>
      </Container>
    </div>
  )
}

export default RouteSearch
