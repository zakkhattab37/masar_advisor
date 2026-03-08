import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faSubway, faBus, faShuttleVan, faSyncAlt, faMapMarkerAlt, faCircle } from '@fortawesome/free-solid-svg-icons'
import './RouteFlowVisual.css'

const typeConfig = {
  metro:    { icon: faSubway,      color: '#1C74E9', bg: '#e8f1fd' },
  bus:      { icon: faBus,         color: '#3C9C5C', bg: '#e8f5ee' },
  microbus: { icon: faShuttleVan,  color: '#C37507', bg: '#fdf3e3' },
  transfer: { icon: faSyncAlt,     color: '#E31C1C', bg: '#fde8e8' },
  walk:     { icon: faMapMarkerAlt,color: '#65758B', bg: '#f0f0f0' },
  depart:   { icon: faCircle,      color: '#1C74E9', bg: '#e8f1fd' },
  arrive:   { icon: faMapMarkerAlt,color: '#E31C1C', bg: '#fde8e8' },
}

function RouteFlowVisual({ steps }) {
  // Build flow nodes: only include segment starts and endpoints
  const nodes = []
  steps.forEach((step, i) => {
    const cfg = typeConfig[step.type] || typeConfig.bus
    if (i === 0) {
      nodes.push({ label: step.from || 'Origin', type: 'depart' })
    }
    if (step.type !== 'depart' && step.type !== 'arrive') {
      nodes.push({ label: step.vehicle || step.line || step.type, type: step.type, isSegment: true, cfg })
    }
    if (step.to) {
      nodes.push({ label: step.to, type: step.type === 'transfer' ? 'transfer' : (i === steps.length - 1 ? 'arrive' : 'stop') })
    }
  })

  return (
    <div className="route-flow">
      <h6 className="route-flow__title">Route Overview</h6>
      <div className="route-flow__track">
        {steps.map((step, i) => {
          const cfg = typeConfig[step.type] || typeConfig.bus
          const isFirst = i === 0
          const isLast = i === steps.length - 1

          return (
            <div key={i} className="route-flow__segment">
              {/* Origin node */}
              {isFirst && (
                <div className="route-flow__node route-flow__node--origin">
                  <div className="route-flow__node-dot" style={{ background: '#1C74E9' }} />
                  <span className="route-flow__node-label">{step.from || 'Start'}</span>
                </div>
              )}

              {/* Segment bar */}
              {step.type !== 'depart' && step.type !== 'arrive' && (
                <div className="route-flow__bar" style={{ background: cfg.bg, borderColor: cfg.color }}>
                  <FontAwesomeIcon icon={cfg.icon} style={{ color: cfg.color }} />
                  <span style={{ color: cfg.color }}>{step.vehicle || step.line || step.type}</span>
                </div>
              )}

              {/* Destination/transfer node */}
              {step.to && (
                <div className={`route-flow__node ${isLast ? 'route-flow__node--dest' : 'route-flow__node--transfer'}`}>
                  <div
                    className="route-flow__node-dot"
                    style={{ background: isLast ? '#E31C1C' : '#ff9800' }}
                  />
                  <span className="route-flow__node-label">{step.to}</span>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default RouteFlowVisual
