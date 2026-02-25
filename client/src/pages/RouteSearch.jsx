import { useState } from 'react'
import { Container, Row, Col, Form, Button, Alert } from 'react-bootstrap'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faMapMarkerAlt, faBullseye, faSearch, faExchangeAlt,
  faBan, faLightbulb, faInfoCircle, faSpinner
} from '@fortawesome/free-solid-svg-icons'
import { useOutletContext } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import RouteCard from '../components/RouteCard'
import './RouteSearch.css'

const MOCK_ROUTES = [
  {
    rank: 'fastest',
    durationMin: 28,
    costEGP: 14,
    transfers: 1,
    modes: ['metro', 'bus'],
    origin: 'Dokki Station',
    destination: 'Nasr City (City Hall)',
    steps: [
      { type: 'depart', from: 'Dokki Station', instruction: 'Start at Dokki Metro Station (Line 2)' },
      { type: 'metro', from: 'Dokki', to: 'Tahrir Square', vehicle: 'Metro Line 2', line: 'Line 2 — Shobra el-Kheima ↔ El-Mounib', instruction: 'Board Metro Line 2 towards Shobra el-Kheima', stops: 3, durationMin: 10 },
      { type: 'transfer', at: 'Tahrir Square', from: 'Tahrir Square Metro', to: 'Tahrir Square Bus Stop', instruction: 'Exit metro and walk ~2 min to Bus Stop at Tahrir Square' },
      { type: 'bus', from: 'Tahrir Square', to: 'Nasr City (City Hall)', vehicle: 'Bus 80', line: 'Route 80 — Tahrir ↔ Nasr City', instruction: 'Take Bus 80 towards Nasr City', stops: 7, durationMin: 18 },
      { type: 'arrive', to: 'Nasr City (City Hall)', instruction: 'Arrive at Nasr City — City Hall terminus' },
    ],
  },
  {
    rank: 'balanced',
    durationMin: 35,
    costEGP: 9,
    transfers: 1,
    modes: ['metro', 'microbus'],
    origin: 'Dokki Station',
    destination: 'Nasr City (City Hall)',
    steps: [
      { type: 'depart', from: 'Dokki Station', instruction: 'Start at Dokki Metro Station' },
      { type: 'metro', from: 'Dokki', to: 'Heliopolis', vehicle: 'Metro Line 1', line: 'Line 1 — Helwan ↔ New El-Marg', instruction: 'Board Metro Line 1 towards New El-Marg', stops: 6, durationMin: 18 },
      { type: 'transfer', at: 'Heliopolis', from: 'Heliopolis Metro Station', to: 'Microbus Terminal', instruction: 'Walk 4 min to Heliopolis Microbus terminal' },
      { type: 'microbus', from: 'Heliopolis', to: 'Nasr City (City Hall)', vehicle: 'Microbus 901', line: 'Route 901 — Heliopolis ↔ Nasr City', instruction: 'Take microbus 901 towards Nasr City', stops: 4, durationMin: 17 },
      { type: 'arrive', to: 'Nasr City (City Hall)', instruction: 'Arrive at Nasr City City Hall stop' },
    ],
  },
  {
    rank: 'cheapest',
    durationMin: 50,
    costEGP: 6,
    transfers: 0,
    modes: ['bus'],
    origin: 'Dokki Station',
    destination: 'Nasr City (City Hall)',
    steps: [
      { type: 'depart', from: 'Dokki — Tahrir St. Bus Stop', instruction: 'Start at the bus stop on Tahrir Street, Dokki' },
      { type: 'bus', from: 'Dokki', to: 'Nasr City (City Hall)', vehicle: 'Bus 360', line: 'Route 360 — Dokki ↔ Nasr City (Direct)', instruction: 'Take direct Bus 360. No transfers needed.', stops: 19, durationMin: 50 },
      { type: 'arrive', to: 'Nasr City (City Hall)', instruction: 'Arrive at Nasr City City Hall bus terminus' },
    ],
  },
]

const POPULAR_LOCATIONS = [
  'Tahrir Square', 'Dokki Station', 'Nasr City (City Hall)', 'Heliopolis',
  'Maadi', 'Zamalek', 'Shobra', 'Mohandessin', 'Giza Square',
  'Cairo International Airport', 'Cairo University', 'Ain Shams',
]

function RouteSearch() {
  const { sidebarOpen } = useOutletContext()
  const [startLocation, setStartLocation] = useState('')
  const [destination, setDestination] = useState('')
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [startSuggestions, setStartSuggestions] = useState([])
  const [destSuggestions, setDestSuggestions] = useState([])
  const [resultsKey, setResultsKey] = useState(0)

  const filterSuggestions = (value) =>
    POPULAR_LOCATIONS.filter(l => l.toLowerCase().includes(value.toLowerCase())).slice(0, 5)

  const handleSwap = () => {
    setStartLocation(destination)
    setDestination(startLocation)
    setResults(null)
    setError('')
  }

  const handleSearch = async (e) => {
    e.preventDefault()
    setError('')
    setResults(null)
    setStartSuggestions([])
    setDestSuggestions([])

    if (!startLocation.trim()) { setError('Please enter a starting location.'); return }
    if (!destination.trim()) { setError('Please enter a destination.'); return }
    if (startLocation.trim().toLowerCase() === destination.trim().toLowerCase()) {
      setError('Starting location and destination cannot be the same.'); return
    }

    setLoading(true)
    await new Promise(r => setTimeout(r, 1400))
    setLoading(false)
    setResultsKey(k => k + 1)
    setResults(MOCK_ROUTES)
  }

  return (
    <div className="home-layout">
      <Container fluid>
        <Row>
          <Col lg={2}>
            <Sidebar sidebarOpen={sidebarOpen} />
          </Col>

          <Col lg={sidebarOpen ? 10 : 12} className={`main-col ${sidebarOpen ? 'main-col-with-sidebar' : 'full-width'}`}>
            {/* Hero */}
            <div className="rs-hero animate__animated animate__fadeIn">
              <div className="rs-hero__content">
                <h1 className="rs-hero__title animate__animated animate__fadeInDown">Find Your Route</h1>
                <p className="rs-hero__subtitle animate__animated animate__fadeInUp animate__delay-1s">
                  Search Cairo's Metro, Bus, and Microbus network — get ranked, step-by-step routes in seconds.
                </p>
              </div>
            </div>

            <div className="rs-body">
              {/* Search Form */}
              <div className="rs-search-box animate__animated animate__fadeInUp">
                <div className="rs-search-box__header">
                  <FontAwesomeIcon icon={faBullseye} className="rs-search-box__icon" />
                  <span>Where are you going?</span>
                </div>

                {error && (
                  <Alert variant="danger" className="mb-3 d-flex align-items-center gap-2 animate__animated animate__headShake">
                    <FontAwesomeIcon icon={faInfoCircle} /> {error}
                  </Alert>
                )}

                <Form onSubmit={handleSearch}>
                  <Row className="g-3 align-items-start">
                    <Col md={5} className="position-relative">
                      <div className="rs-input-wrap">
                        <span className="rs-input-icon rs-input-icon--start"><FontAwesomeIcon icon={faBullseye} /></span>
                        <Form.Control
                          type="text"
                          id="startLocation"
                          placeholder="Starting point (e.g. Dokki Station)"
                          value={startLocation}
                          className="rs-input"
                          autoComplete="off"
                          onChange={e => {
                            setStartLocation(e.target.value)
                            setStartSuggestions(e.target.value.length > 0 ? filterSuggestions(e.target.value) : [])
                            setResults(null)
                          }}
                        />
                      </div>
                      {startSuggestions.length > 0 && (
                        <ul className="rs-suggestions">
                          {startSuggestions.map(s => (
                            <li key={s} onClick={() => { setStartLocation(s); setStartSuggestions([]) }}>
                              <FontAwesomeIcon icon={faMapMarkerAlt} className="me-2 text-muted" />{s}
                            </li>
                          ))}
                        </ul>
                      )}
                    </Col>

                    <Col md={1} className="text-center">
                      <button type="button" className="rs-swap-btn" onClick={handleSwap} title="Swap locations">
                        <FontAwesomeIcon icon={faExchangeAlt} />
                      </button>
                    </Col>

                    <Col md={5} className="position-relative">
                      <div className="rs-input-wrap">
                        <span className="rs-input-icon rs-input-icon--dest"><FontAwesomeIcon icon={faMapMarkerAlt} /></span>
                        <Form.Control
                          type="text"
                          id="destination"
                          placeholder="Destination (e.g. Nasr City)"
                          value={destination}
                          className="rs-input"
                          autoComplete="off"
                          onChange={e => {
                            setDestination(e.target.value)
                            setDestSuggestions(e.target.value.length > 0 ? filterSuggestions(e.target.value) : [])
                            setResults(null)
                          }}
                        />
                      </div>
                      {destSuggestions.length > 0 && (
                        <ul className="rs-suggestions">
                          {destSuggestions.map(s => (
                            <li key={s} onClick={() => { setDestination(s); setDestSuggestions([]) }}>
                              <FontAwesomeIcon icon={faMapMarkerAlt} className="me-2 text-muted" />{s}
                            </li>
                          ))}
                        </ul>
                      )}
                    </Col>

                    <Col md={1}>
                      <Button type="submit" className="rs-search-btn w-100" disabled={loading} title="Search routes">
                        {loading ? <FontAwesomeIcon icon={faSpinner} spin /> : <FontAwesomeIcon icon={faSearch} />}
                      </Button>
                    </Col>
                  </Row>
                </Form>

                <div className="rs-tips">
                  <FontAwesomeIcon icon={faLightbulb} className="me-1 text-warning" />
                  <small>Try: <em onClick={() => { setStartLocation('Dokki Station'); setDestination('Nasr City (City Hall)') }} className="rs-tip-link">Dokki → Nasr City</em> · <em onClick={() => { setStartLocation('Maadi'); setDestination('Cairo University') }} className="rs-tip-link">Maadi → Cairo University</em></small>
                </div>
              </div>

              {/* Loading */}
              {loading && (
                <div className="rs-loading animate__animated animate__fadeIn">
                  <div className="rs-loading__spinner" />
                  <p>Finding the best routes for you…</p>
                </div>
              )}

              {/* Results */}
              {results && !loading && (
                <div key={resultsKey} className="rs-results">
                  <div className="rs-results__header animate__animated animate__fadeInDown">
                    <h2 className="rs-results__title">{results.length} Routes Found</h2>
                    <p className="rs-results__subtitle">
                      <strong>{startLocation}</strong> → <strong>{destination}</strong> · Ranked by best overall option
                    </p>
                  </div>

                  <div className="rs-results__legend animate__animated animate__fadeIn">
                    <span className="rs-legend-item rs-legend--fastest">⚡ Fastest</span>
                    <span className="rs-legend-item rs-legend--balanced">⚖️ Balanced</span>
                    <span className="rs-legend-item rs-legend--cheapest">💰 Cheapest</span>
                  </div>

                  {results.map((route, i) => (
                    <div
                      key={i}
                      className={`animate__animated animate__fadeInUp`}
                      style={{ animationDelay: `${i * 0.15}s` }}
                    >
                      <RouteCard route={route} rank={route.rank} />
                    </div>
                  ))}

                  <div className="rs-disclaimer animate__animated animate__fadeIn animate__delay-1s">
                    <FontAwesomeIcon icon={faInfoCircle} className="me-2" />
                    Travel times and fares are approximate. Actual times may vary due to traffic conditions.
                  </div>
                </div>
              )}

              {/* Empty state */}
              {results && results.length === 0 && !loading && (
                <div className="rs-empty animate__animated animate__zoomIn">
                  <FontAwesomeIcon icon={faBan} className="rs-empty__icon" />
                  <h3>No Routes Found</h3>
                  <p>We couldn't find a public transport route between these locations.</p>
                  <ul>
                    <li>Check if the location names are correct</li>
                    <li>Try nearby landmarks or station names</li>
                    <li>The route may not be covered yet in our network</li>
                  </ul>
                  <Button variant="primary" onClick={() => setResults(null)}>Try Another Search</Button>
                </div>
              )}
            </div>
          </Col>
        </Row>
      </Container>
    </div>
  )
}

export default RouteSearch
