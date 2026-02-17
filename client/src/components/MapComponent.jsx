import './MapComponent.css'

function MapComponent({ 
  center = [31.2357, 30.0444],
  zoom = 11,
  markers = [],
  height = '400px',
  onLocationSelect
}) {
  return (
    <div className="map-container" style={{ height, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8f9fa', borderRadius: '12px' }}>
      <div style={{ textAlign: 'center', padding: '40px' }}>
        <div style={{ fontSize: '64px', marginBottom: '20px' }}>🗺️</div>
        <h3 style={{ color: '#495057', marginBottom: '10px' }}>Cairo Transit Map</h3>
        <p style={{ color: '#6c757d', marginBottom: '20px' }}>
          Interactive map showing Cairo's public transportation network
        </p>
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
          {markers.map((marker, index) => (
            <span 
              key={index}
              style={{
                padding: '8px 16px',
                background: marker.color || '#1C74E9',
                color: 'white',
                borderRadius: '20px',
                fontSize: '14px',
                fontWeight: '500'
              }}
            >
              {marker.label} Location
            </span>
          ))}
        </div>
        <p style={{ color: '#adb5bd', marginTop: '20px', fontSize: '14px' }}>
          Map integration coming soon
        </p>
      </div>
    </div>
  )
}

export default MapComponent
