import { GoogleMap, useJsApiLoader, Marker } from '@react-google-maps/api';
import React, { useCallback, useMemo } from 'react';
import './MapComponent.css';

const containerStyle = {
  width: '100%',
  height: '100%',
  borderRadius: '12px'
};

const defaultCenter = {
  lat: 30.0444,
  lng: 31.2357
};

const mapOptions = {
  disableDefaultUI: false,
  zoomControl: true,
  mapTypeControl: false,
  streetViewControl: false,
  fullscreenControl: true,
  styles: [
    {
      "featureType": "poi",
      "elementType": "labels.text.fill",
      "stylers": [{"color": "#747474"},{"lightness": "23"}]
    },
    {
      "featureType": "poi.attraction",
      "elementType": "geometry.fill",
      "stylers": [{"color": "#f5f5f5"}]
    },
    {
      "featureType": "poi.business",
      "elementType": "geometry.fill",
      "stylers": [{"color": "#f5f5f5"}]
    },
    {
      "featureType": "poi.government",
      "elementType": "geometry.fill",
      "stylers": [{"color": "#f5f5f5"}]
    },
    {
      "featureType": "poi.medical",
      "elementType": "geometry.fill",
      "stylers": [{"color": "#f5f5f5"}]
    },
    {
      "featureType": "poi.park",
      "elementType": "geometry.fill",
      "stylers": [{"color": "#e5f5e0"}]
    },
    {
      "featureType": "poi.place_of_worship",
      "elementType": "geometry.fill",
      "stylers": [{"color": "#f5f5f5"}]
    },
    {
      "featureType": "poi.school",
      "elementType": "geometry.fill",
      "stylers": [{"color": "#f5f5f5"}]
    },
    {
      "featureType": "poi.sports_complex",
      "elementType": "geometry.fill",
      "stylers": [{"color": "#f5f5f5"}]
    },
    {
      "featureType": "road.highway",
      "elementType": "geometry.fill",
      "stylers": [{"color": "#ffffff"}]
    },
    {
      "featureType": "road.highway",
      "elementType": "geometry.stroke",
      "stylers": [{"color": "#a8a8a8"}]
    },
    {
      "featureType": "road.arterial",
      "elementType": "geometry.fill",
      "stylers": [{"color": "#ffffff"}]
    },
    {
      "featureType": "road.local",
      "elementType": "geometry.fill",
      "stylers": [{"color": "#ffffff"}]
    },
    {
      "featureType": "transit.station",
      "elementType": "geometry.fill",
      "stylers": [{"color": "#eeeeee"}]
    },
    {
      "featureType": "water",
      "elementType": "geometry.fill",
      "stylers": [{"color": "#c9e7f2"}]
    }
  ]
};


const libraries = ['places'];

function GoogleMapComponent({ center, zoom, markers, height = '400px' }) {
  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: "AIzaSyCtFZinRX2bbk7iFT2P0uCEV9JDoQ8C16A",
    libraries
  });

  const mapCenter = useMemo(() => {
    if (center && center.length === 2) {
      return { lat: center[0], lng: center[1] };
    }
    return defaultCenter;
  }, [center]);

  const [map, setMap] = React.useState(null);

  const onLoad = useCallback(function callback(map) {
    setMap(map);
  }, []);

  const onUnmount = useCallback(function callback(map) {
    setMap(null);
  }, []);

  if (!isLoaded) {
    return (
      <div className="map-container" style={{ height, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8f9fa' }}>
        <div>Loading Map...</div>
      </div>
    );
  }

  return (
    <div className="map-container" style={{ height }}>
      <GoogleMap
        mapContainerStyle={containerStyle}
        center={mapCenter}
        zoom={zoom || 12}
        onLoad={onLoad}
        onUnmount={onUnmount}
        options={mapOptions}
      >
        {markers && markers.map((marker, index) => (
          <Marker
            key={index}
            position={{ lat: marker.latitude, lng: marker.longitude }}
            title={marker.label && typeof marker.label === 'string' ? marker.label : undefined}
            // Note: Standard Markers don't easily support custom React component icons without converting to SVG/image
            // For now using default markers or basic customization if needed
          />
        ))}
      </GoogleMap>
    </div>
  );
}

export default React.memo(GoogleMapComponent);
