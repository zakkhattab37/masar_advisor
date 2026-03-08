import React, { useRef, useEffect, useMemo } from 'react';
import L from 'leaflet';
import './MapComponent.css';

// Fix default Leaflet marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const DEFAULT_CENTER = [30.0444, 31.2357]; // Cairo

function GoogleMapComponent({ center, zoom, markers, height = '400px' }) {
  const mapRef     = useRef(null);
  const leafletRef = useRef(null);
  const markerRefs = useRef([]);

  const mapCenter = useMemo(() => {
    if (center && center.length === 2) return [center[0], center[1]];
    return DEFAULT_CENTER;
  }, [center]);

  // Initialise map once
  useEffect(() => {
    if (leafletRef.current) return;
    leafletRef.current = L.map(mapRef.current, {
      center: mapCenter,
      zoom: zoom || 12,
      zoomControl: true,
    });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(leafletRef.current);

    return () => {
      leafletRef.current?.remove();
      leafletRef.current = null;
    };
  }, []);

  // Update center/zoom
  useEffect(() => {
    if (!leafletRef.current) return;
    leafletRef.current.setView(mapCenter, zoom || leafletRef.current.getZoom());
  }, [mapCenter, zoom]);

  // Update markers
  useEffect(() => {
    if (!leafletRef.current) return;
    markerRefs.current.forEach(m => m.remove());
    markerRefs.current = [];
    if (markers && markers.length) {
      markers.forEach(marker => {
        const m = L.marker([marker.latitude, marker.longitude]).addTo(leafletRef.current);
        if (marker.label && typeof marker.label === 'string') m.bindPopup(marker.label);
        markerRefs.current.push(m);
      });
    }
  }, [markers]);

  return (
    <div className="map-container" style={{ height }}>
      <div ref={mapRef} style={{ width: '100%', height: '100%', borderRadius: '12px' }} />
    </div>
  );
}

export default React.memo(GoogleMapComponent);
