import React, { useState, useEffect } from 'react'
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom'
import { MapPin, Users, Clock, Wallet, AlertCircle, Compass, Navigation } from 'lucide-react'
import { Layout, Button, GlassCard, Input, Badge } from '@/components/Common'
import { useRide } from '@/hooks/useAuth'
import toast from 'react-hot-toast'
import GoogleMapContainer from '@/components/GoogleMapContainer'

// Custom SVG Icons for map markers
// Replaced Leaflet Map rendering with GoogleMapContainer

/**
 * Ride Booking Page
 * Complete ride booking flow with GPS map selection and ₹20/km pricing
 */
const RideBooking = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const { createRide, loading } = useRide()

  // Selection Map Mode: 'pickup' or 'dropoff' coordinate picker
  const [activePicker, setActivePicker] = useState('pickup')
  const [isResolving, setIsResolving] = useState(false)

  // Coordinate States
  const [pickupCoords, setPickupCoords] = useState(location.state?.pickupCoords || [13.0827, 80.2707])
  const [dropoffCoords, setDropoffCoords] = useState(location.state?.dropoffCoords || [13.0475, 80.2824])

  const [formData, setFormData] = useState({
    pickup: location.state?.pickup || 'Chennai Central Station',
    dropoff: location.state?.dropoff || 'Marina Beach',
    rideType: location.state?.vehicleType || location.state?.rideType || 'comfort',
    passengers: 1,
    notes: '',
  })

  // Dynamic Fare State
  const [fare, setFare] = useState({
    base: 50,
    distance: location.state?.estimatedDistance ? parseFloat(location.state.estimatedDistance) : 3.5,
    surge: 1,
    total: location.state?.estimatedFare ? parseInt(location.state.estimatedFare) : 120,
  })

  const rideTypes = [
    { id: 'carpool', name: 'Carpool', icon: '👥', price: 14 },
    { id: 'economy', name: 'Economy', icon: '🚗', price: 18 },
    { id: 'comfort', name: 'Comfort', icon: '✨', price: 20 }, // ₹20 per km as requested!
    { id: 'premium', name: 'Premium', icon: '👑', price: 28 },
  ]

  const selectedType = rideTypes.find(t => t.id === formData.rideType) || rideTypes[2];

  // Geodesic distance calculation via Haversine
  const calculateHaversineDistance = (coords1, coords2) => {
    if (!coords1 || !coords2) return 0;
    const [lat1, lon1] = coords1;
    const [lat2, lon2] = coords2;
    const R = 6371; // Earth radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const d = R * c;
    // Road route factor
    return d * 1.25;
  };

  // Reverse geocoding via OpenStreetMap Nominatim API
  const reverseGeocode = async (lat, lng, target) => {
    setIsResolving(true);
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18`);
      const data = await response.json();
      
      // Shorten display name for input field
      const displayName = data.display_name 
        ? data.display_name.split(',').slice(0, 3).join(',')
        : `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
      
      if (target === 'pickup') {
        setFormData(prev => ({ ...prev, pickup: displayName }));
        setPickupCoords([lat, lng]);
        toast.success('Pickup point marked!');
      } else {
        setFormData(prev => ({ ...prev, dropoff: displayName }));
        setDropoffCoords([lat, lng]);
        toast.success('Dropoff point marked!');
      }
    } catch (error) {
      const fallbackName = `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
      if (target === 'pickup') {
        setFormData(prev => ({ ...prev, pickup: fallbackName }));
        setPickupCoords([lat, lng]);
      } else {
        setFormData(prev => ({ ...prev, dropoff: fallbackName }));
        setDropoffCoords([lat, lng]);
      }
    } finally {
      setIsResolving(false);
    }
  };

  // Browser Geolocation trigger
  const handleUseCurrentLocation = () => {
    if (navigator.geolocation) {
      toast.success('Requesting device GPS coordinates...');
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          reverseGeocode(latitude, longitude, 'pickup');
        },
        (err) => {
          toast.error('Unable to fetch device GPS. Click on the map to set pickup.');
        }
      );
    } else {
      toast.error('Device GPS not supported by browser.');
    }
  };

  const handleMapClick = (latlng) => {
    reverseGeocode(latlng.lat, latlng.lng, activePicker);
  };

  // GPS-based Fare Calculation
  useEffect(() => {
    if (pickupCoords && dropoffCoords) {
      const drivingDistance = calculateHaversineDistance(pickupCoords, dropoffCoords);
      if (drivingDistance > 0) {
        const surgeFactor = formData.rideType === 'premium' ? 1.25 : 1.0;
        const baseRate = 50; // Base booking rate
        const ratePerKm = selectedType.price; // Dynamic price per km (Comfort is ₹20)
        const total = Math.round(baseRate + (drivingDistance * ratePerKm) * surgeFactor);

        setFare({
          base: baseRate,
          distance: parseFloat(drivingDistance.toFixed(1)),
          surge: surgeFactor,
          total: total
        });
      }
    }
  }, [pickupCoords, dropoffCoords, formData.rideType]);

  const handleBooking = async (e) => {
    e.preventDefault()

    if (!formData.pickup || !formData.dropoff) {
      toast.error('Please specify pickup and dropoff points')
      return
    }

    try {
      const user = JSON.parse(localStorage.getItem('user'));
      
      const rideData = {
        passengerId: user?._id,
        pickup: {
          address: formData.pickup,
          lat: pickupCoords[0],
          lng: pickupCoords[1]
        },
        dropoff: {
          address: formData.dropoff,
          lat: dropoffCoords[0],
          lng: dropoffCoords[1]
        },
        type: formData.rideType === 'carpool' ? 'carpool' : 'on-demand',
        fare: fare.total,
        distance: fare.distance,
        notes: formData.notes,
      }
      
      const result = await createRide(rideData)
      toast.success('Booking requested! Dispatching driver...')
      navigate(`/live-tracking/${result.id}`)
    } catch (error) {
      toast.error(error.response?.data?.message || 'Ride request failed')
    }
  }

  return (
    <Layout role="passenger">
      {/* Dark Leaflet Tiles Inverter style */}
      <style dangerouslySetInnerHTML={{__html: `
        .leaflet-container .leaflet-tile-container img {
          filter: invert(100%) hue-rotate(180deg) brightness(95%) contrast(90%) !important;
        }
        .leaflet-container {
          background: #070913 !important;
        }
      `}} />

      <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.06),_transparent_30%),linear-gradient(180deg,_#070913_0%,_#0c0f20_100%)] py-10">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 space-y-6">
          
          <div className="rounded-[2rem] border border-white/10 bg-slate-950/70 p-6 shadow-2xl backdrop-blur-xl text-left">
            <h1 className="text-3xl font-extrabold text-white mb-2">Book Your Ride</h1>
            <p className="text-slate-400 text-sm">Select locations on the GPS map or use device coordinates for exact ₹20/km calculations.</p>
          </div>

          <form onSubmit={handleBooking} className="space-y-6 text-left">
            {/* Map Picker Container */}
            <GlassCard className="bg-slate-900/35 border-slate-800/80 p-0 overflow-hidden relative z-10">
              <div className="h-64 relative">
                <GoogleMapContainer 
                  pickup={pickupCoords ? { lat: pickupCoords[0], lng: pickupCoords[1] } : null}
                  dropoff={dropoffCoords ? { lat: dropoffCoords[0], lng: dropoffCoords[1] } : null}
                  zoom={13}
                  interactive={true}
                  onMapClick={(latlng) => handleMapClick(latlng)}
                />

                <div className="absolute top-4 left-4 right-4 flex justify-between z-[1000] gap-2">
                  <div className="bg-slate-950/80 backdrop-blur-md border border-white/10 rounded-xl p-1 flex gap-1 shadow-2xl">
                    <button
                      type="button"
                      onClick={() => setActivePicker('pickup')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                        activePicker === 'pickup' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      Set Pickup
                    </button>
                    <button
                      type="button"
                      onClick={() => setActivePicker('dropoff')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                        activePicker === 'dropoff' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      Set Dropoff
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleUseCurrentLocation}
                    className="bg-slate-950/80 backdrop-blur-md border border-white/10 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-200 hover:text-white hover:bg-slate-900 shadow-2xl flex items-center gap-1"
                  >
                    <Navigation className="w-3.5 h-3.5 text-blue-400" /> Current GPS
                  </button>
                </div>

                <div className="absolute bottom-4 left-4 bg-slate-950/80 backdrop-blur-md border border-white/10 rounded-xl px-3 py-1.5 z-[1000] text-[10px] text-slate-400 font-bold">
                  Click map to place <span className={activePicker === 'pickup' ? 'text-emerald-400 font-extrabold' : 'text-blue-400 font-extrabold'}>{activePicker.toUpperCase()}</span>
                </div>
              </div>
            </GlassCard>

            {/* Location Selection */}
            <GlassCard className="bg-slate-900/35 border-slate-800/80">
              <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                <Compass className="w-5 h-5 text-blue-500" /> Coordinates Details
              </h2>
              <div className="space-y-4">
                <Input
                  icon={MapPin}
                  label="Pickup Point (Geocoded Address)"
                  placeholder="Click Set Pickup on map above"
                  value={formData.pickup}
                  onChange={(e) => setFormData({ ...formData, pickup: e.target.value })}
                  className="bg-slate-950/75 border-slate-800 text-white rounded-2xl"
                  disabled={isResolving}
                />
                <Input
                  icon={MapPin}
                  label="Dropoff Point (Geocoded Address)"
                  placeholder="Click Set Dropoff on map above"
                  value={formData.dropoff}
                  onChange={(e) => setFormData({ ...formData, dropoff: e.target.value })}
                  className="bg-slate-950/75 border-slate-800 text-white rounded-2xl"
                  disabled={isResolving}
                />
              </div>
            </GlassCard>

            {/* Ride Type Selection */}
            <GlassCard className="bg-slate-900/35 border-slate-800/80">
              <h2 className="text-lg font-bold mb-4">Choose Ride Option</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {rideTypes.map((type) => (
                  <button
                    key={type.id}
                    type="button"
                    onClick={() => {
                      setFormData({ ...formData, rideType: type.id })
                    }}
                    className={`p-4 rounded-2xl border text-left transition-all ${
                      formData.rideType === type.id
                        ? 'bg-blue-600/10 border-blue-500 shadow-lg shadow-blue-500/5'
                        : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="text-2xl mb-2">{type.icon}</div>
                    <p className="font-bold text-white text-xs">{type.name}</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">₹{type.price}/km</p>
                  </button>
                ))}
              </div>
            </GlassCard>

            {/* Passengers & Seats */}
            <GlassCard className="bg-slate-900/35 border-slate-800/80">
              <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                <Users size={18} className="text-blue-500" />
                Passengers / Seats
              </h2>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, passengers: Math.max(1, formData.passengers - 1) })}
                  className="w-10 h-10 bg-slate-950 hover:bg-slate-900 border border-slate-800 rounded-xl flex items-center justify-center font-bold text-white"
                >
                  −
                </button>
                <span className="text-xl font-bold w-8 text-center">{formData.passengers}</span>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, passengers: Math.min(6, formData.passengers + 1) })}
                  className="w-10 h-10 bg-slate-950 hover:bg-slate-900 border border-slate-800 rounded-xl flex items-center justify-center font-bold text-white"
                >
                  +
                </button>
              </div>
            </GlassCard>

            {/* Additional Notes */}
            <GlassCard className="bg-slate-900/35 border-slate-800/80">
              <h2 className="text-lg font-bold mb-4">Additional Details</h2>
              <textarea
                placeholder="Any special Commuting requests? (e.g., non-smoker, gentle driver)"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                className="w-full p-4 rounded-2xl border border-slate-800 bg-slate-950 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 placeholder:text-slate-600 text-sm"
                rows={3}
              />
            </GlassCard>

            {/* Fare Details */}
            <GlassCard className="bg-slate-900/35 border-slate-800/80">
              <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                <Wallet size={18} className="text-emerald-500" />
                Fare Details Breakdown (₹{selectedType.price}/km)
              </h2>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-slate-400">
                  <span>Base Booking Rate</span>
                  <span>₹{fare.base}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>GPS Calculated Distance ({fare.distance} km)</span>
                  <span>₹{Math.round(fare.distance * selectedType.price)}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Surge Multiplier</span>
                  <Badge variant={fare.surge > 1 ? 'warning' : 'success'}>
                    {fare.surge}x
                  </Badge>
                </div>
                <div className="border-t border-slate-800 pt-3 mt-3 flex justify-between text-base font-black text-white">
                  <span>Total GPS Fare</span>
                  <span className="text-blue-400 text-lg">₹{fare.total || 50}</span>
                </div>
              </div>
            </GlassCard>

            {/* Safety Note */}
            <GlassCard className="border-l-4 border-emerald-500 bg-emerald-500/5 border-slate-800 p-5">
              <div className="flex gap-3">
                <AlertCircle size={20} className="text-emerald-400 flex-shrink-0 mt-0.5" />
                <div className="text-xs">
                  <p className="font-bold text-slate-200">Commute with Peace of Mind</p>
                  <p className="text-slate-400 mt-1">
                    All GoRide captains are background verified and real-time monitored for route safety and traffic speed optimization.
                  </p>
                </div>
              </div>
            </GlassCard>

            {/* Book Button */}
            <Button
              type="submit"
              variant="primary"
              size="xl"
              disabled={loading || isResolving}
              className="sticky bottom-4 w-full h-14 bg-gradient-to-r from-blue-500 to-indigo-600 hover:shadow-lg shadow-blue-500/20 font-bold rounded-2xl flex items-center justify-center"
            >
              {loading ? 'Requesting Ride...' : `Book Ride - ₹${fare.total || 50}`}
            </Button>
          </form>
        </div>
      </div>
    </Layout>
  )
}

export default RideBooking
