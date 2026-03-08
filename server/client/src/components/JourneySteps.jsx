import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faSubway, faBus, faShuttleVan, faWalking,
  faMapMarkerAlt, faArrowDown, faSyncAlt
} from '@fortawesome/free-solid-svg-icons'
import './JourneySteps.css'

const stepIcons = {
  metro:    { icon: faSubway,      color: '#1C74E9', label: 'Metro'    },
  bus:      { icon: faBus,         color: '#3C9C5C', label: 'Bus'      },
  microbus: { icon: faShuttleVan,  color: '#C37507', label: 'Microbus' },
  walk:     { icon: faWalking,     color: '#65758B', label: 'Walk'     },
  transfer: { icon: faSyncAlt,     color: '#E31C1C', label: 'Transfer' },
  arrive:   { icon: faMapMarkerAlt,color: '#E31C1C', label: 'Arrive'   },
  depart:   { icon: faMapMarkerAlt,color: '#1C74E9', label: 'Depart'   },
}

function JourneySteps({ steps }) {
  return (
    <div className="journey-steps">
      <h6 className="journey-steps__title">Step-by-Step Directions</h6>
      <div className="journey-steps__list">
        {steps.map((step, i) => {
          const config = stepIcons[step.type] || stepIcons.bus
          return (
            <div key={i} className="journey-step">
              {/* Line connector */}
              <div className="journey-step__connector">
                <div
                  className="journey-step__icon-circle"
                  style={{ borderColor: config.color, background: `${config.color}18` }}
                >
                  <FontAwesomeIcon icon={config.icon} style={{ color: config.color }} />
                </div>
                {i < steps.length - 1 && <div className="journey-step__line" />}
              </div>

              {/* Content */}
              <div className="journey-step__content">
                <div className="journey-step__action">
                  <span
                    className="journey-step__type-badge"
                    style={{ background: `${config.color}18`, color: config.color }}
                  >
                    Step {i + 1} · {config.label}
                  </span>
                </div>
                <div className="journey-step__description">{step.instruction}</div>
                {step.line && (
                  <div className="journey-step__line-info">
                    Line: <strong>{step.line}</strong>
                  </div>
                )}
                {step.stops && (
                  <div className="journey-step__stops">
                    {step.stops} stop{step.stops !== 1 ? 's' : ''}
                    {step.durationMin && ` · ~${step.durationMin} min`}
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default JourneySteps
