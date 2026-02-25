import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faSubway, faBus, faShuttleVan, faClock, faMoneyBillWave,
  faSyncAlt, faChevronDown, faChevronUp, faArrowRight,
  faStar, faThumbsUp, faLeaf
} from '@fortawesome/free-solid-svg-icons'
import { useState } from 'react'
import JourneySteps from './JourneySteps'
import RouteFlowVisual from './RouteFlowVisual'
import './RouteCard.css'

const transportIcons = {
  metro: faSubway,
  bus: faBus,
  microbus: faShuttleVan,
}

const rankConfig = {
  fastest:  { label: 'Fastest',  icon: faStar,     color: '#1C74E9' },
  balanced: { label: 'Balanced', icon: faThumbsUp,  color: '#3C9C5C' },
  cheapest: { label: 'Cheapest', icon: faLeaf,      color: '#C37507' },
}

function RouteCard({ route, rank }) {
  const [expanded, setExpanded] = useState(false)
  const config = rankConfig[rank] || rankConfig.balanced

  return (
    <div className={`route-card route-card--${rank}`}>
      {/* Header */}
      <div className="route-card__header">
        <div className="route-card__rank-badge" style={{ background: config.color }}>
          <FontAwesomeIcon icon={config.icon} className="me-1" />
          {config.label}
        </div>

        <div className="route-card__stats">
          <div className="route-card__stat">
            <FontAwesomeIcon icon={faClock} />
            <span>{route.durationMin} min</span>
          </div>
          <div className="route-card__stat">
            <FontAwesomeIcon icon={faMoneyBillWave} />
            <span>{route.costEGP} EGP</span>
          </div>
          <div className="route-card__stat">
            <FontAwesomeIcon icon={faSyncAlt} />
            <span>{route.transfers} transfer{route.transfers !== 1 ? 's' : ''}</span>
          </div>
        </div>

        {/* Transport modes used */}
        <div className="route-card__modes">
          {route.modes.map((mode, i) => (
            <span key={i} className={`mode-pill mode-pill--${mode}`}>
              <FontAwesomeIcon icon={transportIcons[mode]} className="me-1" />
              {mode.charAt(0).toUpperCase() + mode.slice(1)}
            </span>
          ))}
        </div>
      </div>

      {/* Quick summary */}
      <div className="route-card__summary">
        <span className="route-card__point">{route.origin}</span>
        <FontAwesomeIcon icon={faArrowRight} className="route-card__arrow" />
        {route.steps.filter(s => s.type === 'transfer').map((s, i) => (
          <span key={i}>
            <span className="route-card__transfer">{s.at}</span>
            <FontAwesomeIcon icon={faArrowRight} className="route-card__arrow" />
          </span>
        ))}
        <span className="route-card__point">{route.destination}</span>
      </div>

      {/* Expand/Collapse */}
      <button
        className="route-card__expand-btn"
        onClick={() => setExpanded(!expanded)}
        aria-expanded={expanded}
      >
        {expanded ? 'Hide details' : 'Show step-by-step directions'}
        <FontAwesomeIcon icon={expanded ? faChevronUp : faChevronDown} className="ms-2" />
      </button>

      {/* Expandable content */}
      {expanded && (
        <div className="route-card__details">
          <RouteFlowVisual steps={route.steps} />
          <JourneySteps steps={route.steps} />
        </div>
      )}
    </div>
  )
}

export default RouteCard
