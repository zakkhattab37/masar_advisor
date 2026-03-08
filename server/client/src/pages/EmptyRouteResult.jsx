import { Container, Card, Button, Row, Col } from 'react-bootstrap'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faBan, faSearch, faCog, faMapMarkerAlt, faMap } from '@fortawesome/free-solid-svg-icons'
import './EmptyRouteResult.css'

function EmptyRouteResult() {
  return (
    <Container className="py-4">
      <h1 className="display-5 fw-bold gradient-text mb-2">Empty Route Result</h1>
      <p className="text-secondary mb-4">No route data available</p>

      <Card className="glass-effect border-0 mx-auto" style={{ maxWidth: '800px' }}>
        <Card.Body className="text-center p-5">
          <div style={{ fontSize: '6rem', opacity: 0.6 }}>
            <FontAwesomeIcon icon={faBan} />
          </div>
          <h2 className="h3 mb-3">No Route Found</h2>
          <p className="text-secondary mb-4">
            We couldn't find a route matching your criteria. This could be because:
          </p>
          
          <ul className="list-unstyled text-start mx-auto mb-4" style={{ maxWidth: '500px' }}>
            <li className="border-bottom pb-3 mb-3">
              <span className="text-primary me-2">•</span>
              The destination is not accessible by road
            </li>
            <li className="border-bottom pb-3 mb-3">
              <span className="text-primary me-2">•</span>
              There are no available routes in the network
            </li>
            <li className="border-bottom pb-3 mb-3">
              <span className="text-primary me-2">•</span>
              The search parameters are too restrictive
            </li>
            <li className="pb-3">
              <span className="text-primary me-2">•</span>
              Network data is temporarily unavailable
            </li>
          </ul>

          <h5 className="mb-4">Suggestions</h5>
          <Row className="g-3 mb-4">
            <Col xs={6} md={3}>
              <Card className="glass-effect border-0 h-100">
                <Card.Body className="text-center">
                  <div style={{ fontSize: '2.5rem' }}><FontAwesomeIcon icon={faSearch} /></div>
                  <Card.Text className="small mt-2">Try a different destination</Card.Text>
                </Card.Body>
              </Card>
            </Col>
            <Col xs={6} md={3}>
              <Card className="glass-effect border-0 h-100">
                <Card.Body className="text-center">
                  <div style={{ fontSize: '2.5rem' }}><FontAwesomeIcon icon={faCog} /></div>
                  <Card.Text className="small mt-2">Adjust your search filters</Card.Text>
                </Card.Body>
              </Card>
            </Col>
            <Col xs={6} md={3}>
              <Card className="glass-effect border-0 h-100">
                <Card.Body className="text-center">
                  <div style={{ fontSize: '2.5rem' }}><FontAwesomeIcon icon={faMapMarkerAlt} /></div>
                  <Card.Text className="small mt-2">Check saved places</Card.Text>
                </Card.Body>
              </Card>
            </Col>
            <Col xs={6} md={3}>
              <Card className="glass-effect border-0 h-100">
                <Card.Body className="text-center">
                  <div style={{ fontSize: '2.5rem' }}><FontAwesomeIcon icon={faMap} /></div>
                  <Card.Text className="small mt-2">Explore the map</Card.Text>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          <div className="d-flex gap-3 justify-content-center flex-wrap">
            <Button variant="primary" size="lg">Search Again</Button>
            <Button variant="outline-primary" size="lg">View Saved Routes</Button>
          </div>
        </Card.Body>
      </Card>
    </Container>
  )
}

export default EmptyRouteResult
