import axios from 'axios';

// Haversine formula to compute distance in km
export const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c * 1.25; // Apply a road-winding factor
};

// Polyline decoder to convert Google Maps overview polyline to lat/lng coordinates
export const decodePolyline = (encoded) => {
  if (!encoded) return [];
  const points = [];
  let index = 0,
    len = encoded.length;
  let lat = 0,
    lng = 0;

  while (index < len) {
    let b,
      shift = 0,
      result = 0;
    do {
      b = encoded.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);
    const dlat = result & 1 ? ~(result >> 1) : result >> 1;
    lat += dlat;

    shift = 0;
    result = 0;
    do {
      b = encoded.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);
    const dlng = result & 1 ? ~(result >> 1) : result >> 1;
    lng += dlng;

    points.push({ lat: lat / 1e5, lng: lng / 1e5 });
  }
  return points;
};

// Simple polyline encoder for simulation fallbacks
export const encodePolyline = (points) => {
  let encodeSign = (num) => {
    let sgn_num = num << 1;
    if (num < 0) {
      sgn_num = ~sgn_num;
    }
    let r = '';
    while (sgn_num >= 0x20) {
      r += String.fromCharCode((0x20 | (sgn_num & 0x1f)) + 63);
      sgn_num >>= 5;
    }
    r += String.fromCharCode(sgn_num + 63);
    return r;
  };

  let encoded = '';
  let lastLat = 0;
  let lastLng = 0;

  for (let i = 0; i < points.length; i++) {
    let lat = Math.round(points[i].lat * 1e5);
    let lng = Math.round(points[i].lng * 1e5);
    encoded += encodeSign(lat - lastLat);
    encoded += encodeSign(lng - lastLng);
    lastLat = lat;
    lastLng = lng;
  }
  return encoded;
};

/**
 * Fetch directions from Google Maps API or fall back to simulated route
 */
export const getDirections = async (origin, destination, stops = []) => {
  const apiKey = process.env.GOOGLE_MAPS_API_KEY;

  if (apiKey && apiKey !== 'YOUR_GOOGLE_MAPS_API_KEY' && apiKey.trim() !== '') {
    try {
      let waypoints = '';
      if (stops && stops.length > 0) {
        waypoints = stops.map(s => `${s.lat},${s.lng}`).join('|');
      }

      const url = `https://maps.googleapis.com/maps/api/directions/json?origin=${origin.lat},${origin.lng}&destination=${destination.lat},${destination.lng}${
        waypoints ? `&waypoints=${waypoints}` : ''
      }&key=${apiKey}`;

      const response = await axios.get(url);
      const data = response.data;

      if (data.status === 'OK') {
        const route = data.routes[0];
        const encodedPolyline = route.overview_polyline.points;
        const routeCoordinates = decodePolyline(encodedPolyline);

        const legs = route.legs || [];
        const segments = legs.map((leg) => ({
          startAddress: leg.start_address,
          endAddress: leg.end_address,
          distance: leg.distance.value / 1000, // convert to km
          duration: leg.duration.value / 60, // convert to minutes
          encodedPolyline: leg.polyline ? leg.polyline.points : ''
        }));

        const distance = segments.reduce((sum, s) => sum + s.distance, 0);
        const duration = segments.reduce((sum, s) => sum + s.duration, 0);

        return {
          encodedPolyline,
          routeCoordinates,
          segments,
          distance,
          duration
        };
      } else {
        console.warn('Google Directions API returned status:', data.status);
      }
    } catch (error) {
      console.error('Google Directions API request failed:', error.message);
    }
  }

  // FALLBACK SIMULATED ROUTE
  // Generate simulated route points by linear interpolation between stops
  console.log('[RouteShare AI] Utilizing Simulated Fallback Route Matching Engine');
  
  const allStops = [origin, ...stops, destination];
  const routeCoordinates = [];
  const segments = [];
  let totalDistance = 0;
  let totalDuration = 0;

  for (let i = 0; i < allStops.length - 1; i++) {
    const start = allStops[i];
    const end = allStops[i + 1];

    const dist = calculateDistance(start.lat, start.lng, end.lat, end.lng);
    const dur = dist * 1.5; // average speed assumption (40km/h index)

    totalDistance += dist;
    totalDuration += dur;

    // Interpolate points between i and i+1 to simulate a road polyline
    const steps = Math.max(5, Math.round(dist / 2)); // 1 point per 2km
    const segmentPoints = [];
    for (let s = 0; s <= steps; s++) {
      const fraction = s / steps;
      const lat = start.lat + (end.lat - start.lat) * fraction;
      const lng = start.lng + (end.lng - start.lng) * fraction;
      
      // Add slight random deviation to simulate real roads instead of direct linear paths
      const deviationLat = (Math.sin(fraction * Math.PI * 4) * 0.003) * (s > 0 && s < steps ? 1 : 0);
      const deviationLng = (Math.cos(fraction * Math.PI * 4) * 0.003) * (s > 0 && s < steps ? 1 : 0);

      const pt = { lat: lat + deviationLat, lng: lng + deviationLng };
      routeCoordinates.push(pt);
      segmentPoints.push(pt);
    }

    segments.push({
      startAddress: start.address || `Stop ${i}`,
      endAddress: end.address || `Stop ${i + 1}`,
      distance: parseFloat(dist.toFixed(1)),
      duration: Math.round(dur),
      encodedPolyline: encodePolyline(segmentPoints)
    });
  }

  return {
    encodedPolyline: encodePolyline(routeCoordinates),
    routeCoordinates,
    segments,
    distance: parseFloat(totalDistance.toFixed(1)),
    duration: Math.round(totalDuration)
  };
};
