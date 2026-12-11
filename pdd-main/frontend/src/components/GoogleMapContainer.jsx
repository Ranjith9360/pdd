import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Leaflet custom icons
const createLeafletIcon = (color, svgContent) => {
  return new L.DivIcon({
    html: `<div style="background-color: ${color}; width: 30px; height: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 2px solid white; box-shadow: 0 0 10px rgba(0,0,0,0.4);">${svgContent}</div>`,
    className: 'custom-leaflet-icon',
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  });
};

const leafPickupIcon = createLeafletIcon(
  '#10b981', // Green
  `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color: white;"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"></path><circle cx="12" cy="10" r="3"></circle></svg>`
);

const leafDropoffIcon = createLeafletIcon(
  '#3b82f6', // Blue
  `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color: white;"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"></path><circle cx="12" cy="10" r="3"></circle></svg>`
);

const leafStopIcon = createLeafletIcon(
  '#eab308', // Yellow
  `<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="color: white;"><circle cx="12" cy="12" r="10"></circle></svg>`
);

const leafDriverIcon = createLeafletIcon(
  '#6366f1', // Indigo
  `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="color: white;"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"></path><circle cx="7" cy="17" r="2"></circle><circle cx="17" cy="17" r="2"></circle></svg>`
);

// Map Event Listener Helper for Leaflet
const LeafletEventsHandler = ({ onClick }) => {
  useMapEvents({
    click(e) {
      if (onClick) onClick({ lat: e.latlng.lat, lng: e.latlng.lng });
    }
  });
  return null;
};

// Premium Dark map style array for Google Maps
const darkMapStyle = [
  { elementType: 'geometry', stylers: [{ color: '#0f111a' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#0f111a' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#8c95a5' }] },
  { featureType: 'administrative.locality', elementType: 'labels.text.fill', stylers: [{ color: '#d4dae6' }] },
  { featureType: 'poi', elementType: 'labels.text.fill', stylers: [{ color: '#8c95a5' }] },
  { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#161c2b' }] },
  { featureType: 'poi.park', elementType: 'labels.text.fill', stylers: [{ color: '#56647a' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#1c2235' }] },
  { featureType: 'road', elementType: 'geometry.stroke', stylers: [{ color: '#141824' }] },
  { featureType: 'road', elementType: 'labels.text.fill', stylers: [{ color: '#687790' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#253556' }] },
  { featureType: 'road.highway', elementType: 'geometry.stroke', stylers: [{ color: '#1b263e' }] },
  { featureType: 'road.highway', elementType: 'labels.text.fill', stylers: [{ color: '#97a8c3' }] },
  { featureType: 'transit', elementType: 'geometry', stylers: [{ color: '#192032' }] },
  { featureType: 'transit.station', elementType: 'labels.text.fill', stylers: [{ color: '#8c95a5' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#090b11' }] },
  { featureType: 'water', elementType: 'labels.text.fill', stylers: [{ color: '#3d4b64' }] },
  { featureType: 'water', elementType: 'labels.text.stroke', stylers: [{ color: '#090b11' }] }
];

const GoogleMapContainer = ({
  pickup,
  dropoff,
  stops = [],
  routeCoordinates = [],
  driverPos = null,
  zoom = 12,
  interactive = false,
  onMapClick = null
}) => {
  const [googleMapsLoaded, setGoogleMapsLoaded] = useState(false);
  const [googleMapsLoadError, setGoogleMapsLoadError] = useState(false);
  const mapRef = useRef(null);
  const googleMapObj = useRef(null);
  const markersRef = useRef([]);
  const polylineRef = useRef(null);

  // Dynamic Google script injector
  useEffect(() => {
    if (window.google && window.google.maps) {
      setGoogleMapsLoaded(true);
      return;
    }

    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';
    if (!apiKey || apiKey === 'YOUR_GOOGLE_MAPS_API_KEY' || apiKey.trim() === '') {
      setGoogleMapsLoadError(true);
      return;
    }

    const scriptId = 'google-maps-script';
    let script = document.getElementById(scriptId);
    if (!script) {
      script = document.createElement('script');
      script.id = scriptId;
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`;
      script.async = true;
      script.defer = true;
      
      script.onload = () => setGoogleMapsLoaded(true);
      script.onerror = () => setGoogleMapsLoadError(true);
      
      document.head.appendChild(script);
    } else {
      // Script exists but not loaded fully yet
      const interval = setInterval(() => {
        if (window.google && window.google.maps) {
          setGoogleMapsLoaded(true);
          clearInterval(interval);
        }
      }, 300);
      return () => clearInterval(interval);
    }
  }, []);

  // Initialize and Update Google Map
  useEffect(() => {
    if (!googleMapsLoaded || !mapRef.current) return;

    const google = window.google;
    const centerLatLng = pickup ? { lat: pickup.lat, lng: pickup.lng } : { lat: 13.0827, lng: 80.2707 };

    if (!googleMapObj.current) {
      // Create map instance
      googleMapObj.current = new google.maps.Map(mapRef.current, {
        center: centerLatLng,
        zoom: zoom,
        styles: darkMapStyle,
        disableDefaultUI: true,
        zoomControl: false,
        gestureHandling: interactive ? 'cooperative' : 'none'
      });

      if (interactive && onMapClick) {
        googleMapObj.current.addListener('click', (e) => {
          onMapClick({ lat: e.latLng.lat(), lng: e.latLng.lng() });
        });
      }
    }

    const map = googleMapObj.current;

    // Clear existing markers
    markersRef.current.forEach(m => m.setMap(null));
    markersRef.current = [];

    // Clear existing polyline
    if (polylineRef.current) {
      polylineRef.current.setMap(null);
    }

    const bounds = new google.maps.LatLngBounds();
    let hasPoints = false;

    // Helper to add custom HTML marker
    const addCustomMarker = (position, color, svg, title) => {
      if (!position || !position.lat || !position.lng) return;
      
      const pinContainer = document.createElement('div');
      pinContainer.style.backgroundColor = color;
      pinContainer.style.width = '30px';
      pinContainer.style.height = '30px';
      pinContainer.style.borderRadius = '50%';
      pinContainer.style.display = 'flex';
      pinContainer.style.alignItems = 'center';
      pinContainer.style.justifyContent = 'center';
      pinContainer.style.border = '2px solid white';
      pinContainer.style.boxShadow = '0 0 10px rgba(0,0,0,0.5)';
      pinContainer.innerHTML = svg;

      const marker = new google.maps.marker.AdvancedMarkerElement
        ? new google.maps.marker.AdvancedMarkerElement({
            map,
            position,
            title,
            content: pinContainer
          })
        : new google.maps.Marker({
            position,
            map,
            title,
            icon: {
              url: `data:image/svg+xml;utf-8,${encodeURIComponent(
                `<svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0 0 30 30"><circle cx="15" cy="15" r="13" fill="${color}" stroke="white" stroke-width="2"/></svg>`
              )}`,
              scaledSize: new google.maps.Size(30, 30)
            }
          });

      markersRef.current.push(marker);
      bounds.extend(position);
      hasPoints = true;
    };

    // Add Pickup Pin
    if (pickup) {
      addCustomMarker(
        pickup,
        '#10b981',
        `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"></path><circle cx="12" cy="10" r="3"></circle></svg>`,
        'Pickup Point'
      );
    }

    // Add Destination Pin
    if (dropoff) {
      addCustomMarker(
        dropoff,
        '#3b82f6',
        `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"></path><circle cx="12" cy="10" r="3"></circle></svg>`,
        'Dropoff Destination'
      );
    }

    // Add Stops Pins
    stops.forEach((stop, i) => {
      addCustomMarker(
        stop,
        '#eab308',
        `<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5"><circle cx="12" cy="12" r="10"></circle></svg>`,
        `Stop ${i + 1}: ${stop.address}`
      );
    });

    // Add Live Driver Pin
    if (driverPos) {
      addCustomMarker(
        driverPos,
        '#6366f1',
        `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"></path><circle cx="7" cy="17" r="2"></circle><circle cx="17" cy="17" r="2"></circle></svg>`,
        'Driver Position'
      );
    }

    // Draw Polyline Route
    if (routeCoordinates && routeCoordinates.length > 0) {
      const pathPoints = routeCoordinates.map(pt => ({ lat: pt.lat, lng: pt.lng }));
      
      polylineRef.current = new google.maps.Polyline({
        path: pathPoints,
        geodesic: true,
        strokeColor: '#6366f1',
        strokeOpacity: 0.8,
        strokeWeight: 4,
        map
      });

      pathPoints.forEach(pt => bounds.extend(pt));
      hasPoints = true;
    }

    // Adjust Map bounds to show all markers
    if (hasPoints && !interactive) {
      map.fitBounds(bounds);
    } else if (!hasPoints) {
      map.setCenter(centerLatLng);
    }

  }, [googleMapsLoaded, pickup, dropoff, stops, routeCoordinates, driverPos]);

  // Leaflet fallback center resolver
  const leafletCenter = pickup ? [pickup.lat, pickup.lng] : [13.0827, 80.2707];
  const leafletPickup = pickup ? [pickup.lat, pickup.lng] : null;
  const leafletDropoff = dropoff ? [dropoff.lat, dropoff.lng] : null;
  const leafletRoute = routeCoordinates.map(pt => [pt.lat, pt.lng]);
  const leafletDriver = driverPos ? [driverPos.lat, driverPos.lng] : null;

  if (googleMapsLoadError || (!googleMapsLoaded && !window.google)) {
    // RENDER LEAFLET MAP FALLBACK
    return (
      <div className="relative w-full h-full min-h-[inherit]">
        <style dangerouslySetInnerHTML={{__html: `
          .leaflet-container .leaflet-tile-container img {
            filter: invert(100%) hue-rotate(180deg) brightness(95%) contrast(90%) !important;
          }
          .leaflet-container {
            background: #0f111a !important;
          }
        `}} />
        <MapContainer
          center={leafletCenter}
          zoom={zoom}
          style={{ height: '100%', width: '100%' }}
          zoomControl={false}
          dragging={interactive}
          touchZoom={interactive}
          doubleClickZoom={interactive}
          scrollWheelZoom={interactive}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {interactive && onMapClick && <LeafletEventsHandler onClick={onMapClick} />}
          
          {leafletPickup && (
            <Marker position={leafletPickup} icon={leafPickupIcon}>
              <Popup><span className="text-slate-800 font-bold text-xs">Pickup: {pickup.address}</span></Popup>
            </Marker>
          )}

          {leafletDropoff && (
            <Marker position={leafletDropoff} icon={leafDropoffIcon}>
              <Popup><span className="text-slate-800 font-bold text-xs">Destination: {dropoff.address}</span></Popup>
            </Marker>
          )}

          {stops.map((stop, i) => (
            <Marker key={i} position={[stop.lat, stop.lng]} icon={leafStopIcon}>
              <Popup><span className="text-slate-800 font-bold text-xs">Stop {i+1}: {stop.address}</span></Popup>
            </Marker>
          ))}

          {leafletDriver && (
            <Marker position={leafletDriver} icon={leafDriverIcon}>
              <Popup><span className="text-slate-800 font-bold text-xs">Driver position</span></Popup>
            </Marker>
          )}

          {leafletRoute.length > 0 && (
            <Polyline positions={leafletRoute} color="#6366f1" weight={4} opacity={0.8} />
          )}
        </MapContainer>
      </div>
    );
  }

  // RENDER GOOGLE MAP WRAPPER
  return (
    <div ref={mapRef} style={{ width: '100%', height: '100%', minHeight: 'inherit' }} className="w-full h-full" />
  );
};

export default GoogleMapContainer;
