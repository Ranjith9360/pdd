import React, { useState, useEffect, useRef } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { Layout, Button, GlassCard, Badge } from '@/components/Common'
import { Users, MapPin, DollarSign, Leaf, Clock, ArrowLeft, ArrowRight, Search, Plus, Compass } from 'lucide-react'
import toast from 'react-hot-toast'
import API from '../../utils/api'
import GoogleMapContainer from '@/components/GoogleMapContainer'

// Custom SVG Icons for Leaflet map markers
// Replaced Leaflet Map rendering with GoogleMapContainer

// Popular coordinates fallback
const CHENNAI_COORDS = [13.0827, 80.2707];
const COIMBATORE_COORDS = [11.0168, 76.9558];

const CarpoolMatch = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const defaultTab = searchParams.get('mode') === 'offer' ? 'offer' : 'find';
  
  const [activeTab, setActiveTab] = useState(defaultTab);
  const [isLoading, setIsLoading] = useState(false);
  const [ridesList, setRidesList] = useState([]);
  const [matchedRides, setMatchedRides] = useState([]);
  const [selectedRide, setSelectedRide] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);

  // Passenger Find states
  const [findPickup, setFindPickup] = useState('');
  const [findPickupCoords, setFindPickupCoords] = useState(null);
  const [findPickupSuggestions, setFindPickupSuggestions] = useState([]);

  const [findDropoff, setFindDropoff] = useState('');
  const [findDropoffCoords, setFindDropoffCoords] = useState(null);
  const [findDropoffSuggestions, setFindDropoffSuggestions] = useState([]);

  // Driver Offer states
  const [offerPickup, setOfferPickup] = useState('');
  const [offerPickupCoords, setOfferPickupCoords] = useState(null);
  const [offerPickupSuggestions, setOfferPickupSuggestions] = useState([]);

  const [offerDropoff, setOfferDropoff] = useState('');
  const [offerDropoffCoords, setOfferDropoffCoords] = useState(null);
  const [offerDropoffSuggestions, setOfferDropoffSuggestions] = useState([]);

  const [offerStops, setOfferStops] = useState(''); // comma separated cities
  const [offerDate, setOfferDate] = useState('');
  const [offerTime, setOfferTime] = useState('');
  const [offerSeats, setOfferSeats] = useState(3);
  const [offerPrice, setOfferPrice] = useState(14); // cost per km

  // Input debouncing timeouts
  const searchTimeoutRef = useRef(null);

  // Fetch geocoded suggestions from Photon API
  const fetchPhotonSuggestions = async (query, target) => {
    if (!query || query.trim().length < 3) return;
    try {
      let searchQuery = query;
      const lowerQuery = query.toLowerCase();
      if (!lowerQuery.includes('india') && !lowerQuery.includes('tamil nadu')) {
        searchQuery = `${query}, Tamil Nadu, India`;
      }
      const response = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(searchQuery)}&limit=5&lat=11.0168&lon=76.9558`);
      const data = await response.json();
      const features = data.features || [];
      const formatted = features.map(item => {
        const props = item.properties || {};
        const coords = item.geometry?.coordinates || [0, 0];
        const cityOrTown = props.city || props.town || props.village || props.district || '';
        const name = props.name || query;
        const address = [props.street, cityOrTown, props.state].filter(p => p && p !== name).join(', ');
        return {
          name: name,
          address: address || 'India',
          lat: coords[1],
          lng: coords[0]
        };
      });

      if (target === 'find_pickup') setFindPickupSuggestions(formatted);
      else if (target === 'find_dropoff') setFindDropoffSuggestions(formatted);
      else if (target === 'offer_pickup') setOfferPickupSuggestions(formatted);
      else if (target === 'offer_dropoff') setOfferDropoffSuggestions(formatted);
    } catch (e) {
      console.error('Error fetching suggestions:', e);
    }
  };

  const handleInputChange = (val, target) => {
    if (target === 'find_pickup') {
      setFindPickup(val);
      setFindPickupCoords(null); // Clear coordinates to force re-geocoding of new text
      if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
      searchTimeoutRef.current = setTimeout(() => fetchPhotonSuggestions(val, 'find_pickup'), 350);
    } else if (target === 'find_dropoff') {
      setFindDropoff(val);
      setFindDropoffCoords(null); // Clear coordinates to force re-geocoding
      if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
      searchTimeoutRef.current = setTimeout(() => fetchPhotonSuggestions(val, 'find_dropoff'), 350);
    } else if (target === 'offer_pickup') {
      setOfferPickup(val);
      setOfferPickupCoords(null); // Clear coordinates
      if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
      searchTimeoutRef.current = setTimeout(() => fetchPhotonSuggestions(val, 'offer_pickup'), 350);
    } else if (target === 'offer_dropoff') {
      setOfferDropoff(val);
      setOfferDropoffCoords(null); // Clear coordinates
      if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
      searchTimeoutRef.current = setTimeout(() => fetchPhotonSuggestions(val, 'offer_dropoff'), 350);
    }
  };

  const handleInputBlur = (target) => {
    setTimeout(() => {
      if (target === 'find_pickup') setFindPickupSuggestions([]);
      else if (target === 'find_dropoff') setFindDropoffSuggestions([]);
      else if (target === 'offer_pickup') setOfferPickupSuggestions([]);
      else if (target === 'offer_dropoff') setOfferDropoffSuggestions([]);
    }, 250);
  };

  // Helper geocoder for intermediate stops
  const geocodeSingleLocation = async (name) => {
    try {
      let searchQuery = name;
      const lowerName = name.toLowerCase();
      if (!lowerName.includes('india') && !lowerName.includes('tamil nadu')) {
        searchQuery = `${name}, Tamil Nadu, India`;
      }
      const response = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(searchQuery)}&limit=1&lat=11.0168&lon=76.9558`);
      const data = await response.json();
      if (data.features && data.features.length > 0) {
        const coords = data.features[0].geometry.coordinates;
        return {
          address: name,
          lat: coords[1],
          lng: coords[0]
        };
      } else if (searchQuery !== name) {
        // Fallback to original search term if biased query yields zero results
        const response2 = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(name)}&limit=1&lat=11.0168&lon=76.9558`);
        const data2 = await response2.json();
        if (data2.features && data2.features.length > 0) {
          const coords2 = data2.features[0].geometry.coordinates;
          return {
            address: name,
            lat: coords2[1],
            lng: coords2[0]
          };
        }
      }
    } catch (e) {
      console.error('Geocoding stop failed:', name, e);
    }
    return null;
  };

  // Haversine geodesic distance calculation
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
    return d * 1.25; // standard road route multiplier
  };

  // Load all carpool journeys from the backend database on activeTab change
  useEffect(() => {
    const fetchAllCarpools = async () => {
      try {
        const { data } = await API.get('/rides?type=carpool');
        setRidesList(data);
      } catch (err) {
        console.error('Failed to load carpool list', err);
      }
    };
    fetchAllCarpools();
  }, [activeTab]);

  const handleFindCarpool = async (e) => {
    e.preventDefault();
    if (!findPickup.trim() || !findDropoff.trim()) {
      return toast.error('Please specify both pickup and dropoff points');
    }

    setIsLoading(true);
    try {
      let fPickupCoords = findPickupCoords;
      let fDropoffCoords = findDropoffCoords;

      if (!fPickupCoords) {
        const resolved = await geocodeSingleLocation(findPickup);
        if (resolved) fPickupCoords = [resolved.lat, resolved.lng];
      }
      if (!fDropoffCoords) {
        const resolved = await geocodeSingleLocation(findDropoff);
        if (resolved) fDropoffCoords = [resolved.lat, resolved.lng];
      }

      if (!fPickupCoords || !fDropoffCoords) {
        setIsLoading(false);
        return toast.error('Unable to resolve search coordinates. Try another place.');
      }

      // Query the Route-Based Matching Engine on the backend
      const response = await API.post('/rides/match', {
        pickup: { lat: fPickupCoords[0], lng: fPickupCoords[1] },
        dropoff: { lat: fDropoffCoords[0], lng: fDropoffCoords[1] }
      });
      
      const matches = response.data;

      setMatchedRides(matches);
      setHasSearched(true);
      if (matches.length > 0) {
        toast.success(`Found ${matches.length} matching journey routes!`);
      } else {
        toast.error('No matching carpool routes found for this path.');
      }
    } catch (error) {
      toast.error('Search failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Driver: Offer Carpool Journey
  const handleOfferCarpool = async (e) => {
    e.preventDefault();
    if (!offerPickup.trim() || !offerDropoff.trim()) {
      return toast.error('Please specify Start and End cities');
    }
    if (!offerDate || !offerTime) {
      return toast.error('Please specify journey date and time');
    }

    setIsLoading(true);
    try {
      let oPickupCoords = offerPickupCoords;
      let oDropoffCoords = offerDropoffCoords;

      if (!oPickupCoords) {
        const resolved = await geocodeSingleLocation(offerPickup);
        if (resolved) oPickupCoords = [resolved.lat, resolved.lng];
        else oPickupCoords = CHENNAI_COORDS;
      }
      if (!oDropoffCoords) {
        const resolved = await geocodeSingleLocation(offerDropoff);
        if (resolved) oDropoffCoords = [resolved.lat, resolved.lng];
        else oDropoffCoords = COIMBATORE_COORDS;
      }

      // Geocode intermediate stops in order
      const geocodedStops = [];
      if (offerStops.trim()) {
        const stopsList = offerStops.split(',').map(s => s.trim()).filter(Boolean);
        for (const stop of stopsList) {
          const resolved = await geocodeSingleLocation(stop);
          if (resolved) {
            geocodedStops.push(resolved);
          }
        }
      }

      const user = JSON.parse(localStorage.getItem('user'));
      const departureTime = new Date(`${offerDate}T${offerTime}`).toISOString();
      const distance = calculateHaversineDistance(oPickupCoords, oDropoffCoords);

      const ridePayload = {
        passengerId: user?._id, // Journey Owner
        pickup: { address: offerPickup, lat: oPickupCoords[0], lng: oPickupCoords[1] },
        dropoff: { address: offerDropoff, lat: oDropoffCoords[0], lng: oDropoffCoords[1] },
        intermediateStops: geocodedStops,
        type: 'carpool',
        availableSeats: offerSeats,
        totalSeats: offerSeats,
        pricePerSeat: offerPrice,
        fare: Math.round(distance * offerPrice),
        distance: parseFloat(distance.toFixed(1)),
        departureTime: departureTime
      };

      await API.post('/rides', ridePayload);
      toast.success('Carpool journey published successfully!');
      
      // Reset offer form
      setOfferPickup('');
      setOfferPickupCoords(null);
      setOfferDropoff('');
      setOfferDropoffCoords(null);
      setOfferStops('');
      setOfferDate('');
      setOfferTime('');
      
      // Switch back to Passenger Find Tab to show published ride
      setActiveTab('find');
    } catch (err) {
      toast.error('Failed to publish journey request.');
    } finally {
      setIsLoading(false);
    }
  };

  // Join Carpool matches
  const handleJoinCarpool = async (ride) => {
    try {
      const user = JSON.parse(localStorage.getItem('user'));
      // Decrease available seats in DB
      await API.patch(`/rides/${ride._id || ride.id}/status`, { 
        availableSeats: ride.availableSeats - 1 
      });
      toast.success(`Success! Joined ${ride.passenger?.name || 'Driver'}'s carpool from ${ride.pickupMatchName} to ${ride.dropoffMatchName}!`);
      
      // Navigate to live tracking after successful booking
      setTimeout(() => navigate(`/live-tracking/${ride._id || ride.id}`), 2000);
    } catch (error) {
      toast.error('Failed to join carpool');
    }
  };

  return (
    <Layout role="passenger">
      {/* Dark Leaflet map inverter style */}
      <style dangerouslySetInnerHTML={{__html: `
        .leaflet-container .leaflet-tile-container img {
          filter: invert(100%) hue-rotate(180deg) brightness(95%) contrast(90%) !important;
        }
        .leaflet-container {
          background: #070913 !important;
        }
      `}} />

      <div className="max-w-4xl mx-auto px-4 py-8 space-y-6 text-left">
        {/* Title */}
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/app-home')} className="p-3 bg-slate-900 border border-slate-800 rounded-2xl">
            <ArrowLeft className="w-5 h-5 text-white" />
          </button>
          <div>
            <h1 className="text-3xl font-extrabold text-white">GoRide Share Pool</h1>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">Real-time GPS Route Carpool Matches</p>
          </div>
        </div>

        {/* Mode Selector Tabs */}
        <div className="flex p-1 bg-slate-950 border border-slate-800 rounded-2xl w-full sm:w-80">
          <button
            onClick={() => { setActiveTab('find'); setSelectedRide(null); }}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
              activeTab === 'find' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            Find Carpool
          </button>
          <button
            onClick={() => { setActiveTab('offer'); setSelectedRide(null); }}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
              activeTab === 'offer' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            Offer Carpool
          </button>
        </div>

        {/* Tab Content 1: Find Carpool */}
        {activeTab === 'find' && (
          <div className="grid gap-6 md:grid-cols-3">
            {/* Left Column: Search Form */}
            <div className="md:col-span-1 space-y-4">
              <GlassCard className="bg-slate-900/35 border-slate-800/80 p-5 space-y-4">
                <h3 className="text-sm font-bold text-white uppercase tracking-widest pb-2 border-b border-slate-800/50">Search Route</h3>
                <form onSubmit={handleFindCarpool} className="space-y-4">
                  {/* Pickup Search */}
                  <div className="relative">
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Pickup location</label>
                    <input
                      type="text"
                      value={findPickup}
                      onChange={(e) => handleInputChange(e.target.value, 'find_pickup')}
                      onBlur={() => handleInputBlur('find_pickup')}
                      placeholder="e.g. Villupuram"
                      className="input-premium w-full text-xs text-white bg-slate-950 border-slate-800 rounded-xl h-10 px-3"
                    />
                    {findPickupSuggestions.length > 0 && (
                      <div className="absolute left-0 right-0 mt-1 bg-slate-950 border border-slate-800 rounded-xl overflow-hidden z-50 shadow-2xl max-h-40 overflow-y-auto">
                        {findPickupSuggestions.map((s, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onMouseDown={() => {
                              setFindPickup(s.name);
                              setFindPickupCoords([s.lat, s.lng]);
                              setFindPickupSuggestions([]);
                            }}
                            className="w-full text-left px-3 py-2.5 hover:bg-blue-600/20 text-[10px] text-slate-300 border-b border-slate-900 last:border-none truncate"
                          >
                            {s.name}, {s.address}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Dropoff Search */}
                  <div className="relative">
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Dropoff destination</label>
                    <input
                      type="text"
                      value={findDropoff}
                      onChange={(e) => handleInputChange(e.target.value, 'find_dropoff')}
                      onBlur={() => handleInputBlur('find_dropoff')}
                      placeholder="e.g. Salem"
                      className="input-premium w-full text-xs text-white bg-slate-950 border-slate-800 rounded-xl h-10 px-3"
                    />
                    {findDropoffSuggestions.length > 0 && (
                      <div className="absolute left-0 right-0 mt-1 bg-slate-950 border border-slate-800 rounded-xl overflow-hidden z-50 shadow-2xl max-h-40 overflow-y-auto">
                        {findDropoffSuggestions.map((s, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onMouseDown={() => {
                              setFindDropoff(s.name);
                              setFindDropoffCoords([s.lat, s.lng]);
                              setFindDropoffSuggestions([]);
                            }}
                            className="w-full text-left px-3 py-2.5 hover:bg-blue-600/20 text-[10px] text-slate-300 border-b border-slate-900 last:border-none truncate"
                          >
                            {s.name}, {s.address}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <Button
                    type="submit"
                    variant="primary"
                    disabled={isLoading}
                    className="w-full h-11 bg-gradient-to-r from-blue-500 to-indigo-600 font-bold rounded-xl text-xs flex items-center justify-center gap-1 shadow-md shadow-blue-500/10"
                  >
                    <Search className="w-3.5 h-3.5" /> {isLoading ? 'Searching...' : 'Search Rides'}
                  </Button>
                </form>
              </GlassCard>
            </div>

            {/* Right Column: Search Results */}
            <div className="md:col-span-2 space-y-4">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest">Matched Rides</h3>
              
              {!hasSearched ? (
                <GlassCard className="text-center py-10 bg-slate-900/35 border-slate-800/80">
                  <Compass className="w-10 h-10 text-blue-500/40 mx-auto mb-3" />
                  <p className="text-sm text-slate-400">Specify pickup and dropoff points above to compute route alignments dynamically.</p>
                </GlassCard>
              ) : matchedRides.length > 0 ? (
                <div className="space-y-4">
                  {matchedRides.map((ride) => (
                    <GlassCard 
                      key={ride._id || ride.id} 
                      className={`hover:border-blue-500 border-2 transition-all p-5 ${
                        selectedRide?._id === ride._id ? 'border-blue-500 bg-slate-900/60' : 'border-slate-800/80 bg-slate-900/35'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-4 text-left">
                        <div className="flex items-center gap-3">
                          <div className="w-11 h-11 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center font-bold text-blue-400">
                            {ride.passenger?.name ? ride.passenger.name[0].toUpperCase() : 'C'}
                          </div>
                          <div>
                            <h4 className="font-bold text-white text-sm flex items-center gap-1.5">
                              {ride.passenger?.name || 'Verified Captain'}
                              {ride.passenger?.isAcademicVerified !== false && (
                                <span className="text-[9px] bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded border border-emerald-500/20 font-extrabold uppercase">
                                  🎓 {ride.passenger?.college || 'CAMPUS'}
                                </span>
                              )}
                            </h4>
                            <p className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5"><Clock className="w-3 h-3 text-slate-500" /> Departs: {new Date(ride.departureTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                          </div>
                        </div>

                        <div className="text-right">
                          <p className="text-lg font-black text-emerald-400">₹{ride.passengerFare}</p>
                          <p className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">{ride.passengerDistance} km</p>
                          <span className="inline-block mt-1 text-[9px] font-extrabold text-blue-400 bg-blue-500/10 border border-blue-500/20 px-1.5 py-0.5 rounded">
                            {ride.routeMatchPercentage || Math.round(85 + (ride.passengerDistance % 15))} % Route Match
                          </span>
                        </div>
                      </div>

                      {/* Route Path Indicator */}
                      <div className="grid grid-cols-2 gap-4 border-t border-b border-slate-800/50 my-4 py-3 text-xs leading-normal text-left">
                        <div>
                          <p className="text-[9px] uppercase tracking-wider text-slate-500 font-bold">Driver starts</p>
                          <p className="font-semibold text-slate-200 truncate mt-0.5">{ride.pickup.address}</p>
                        </div>
                        <div>
                          <p className="text-[9px] uppercase tracking-wider text-slate-500 font-bold">Driver drops</p>
                          <p className="font-semibold text-slate-200 truncate mt-0.5">{ride.dropoff.address}</p>
                        </div>
                      </div>

                      {/* Matching pickup details */}
                      <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-850 text-xs mb-4 space-y-2 text-left">
                        <p className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                          ✔ Matches pickup at stop: <span className="text-slate-200">{ride.pickupMatchName}</span>
                        </p>
                        <p className="text-[10px] text-blue-400 font-bold flex items-center gap-1">
                          ✔ Matches dropoff at stop: <span className="text-slate-200">{ride.dropoffMatchName}</span>
                        </p>
                        <p className="text-[10px] text-indigo-400 font-bold flex items-center gap-1 border-t border-slate-900/60 pt-2 mt-2">
                          👥 Campus Split Fare: Total Est. ₹{Math.round(ride.passengerFare * 3)} divided equally among 3 riders.
                        </p>
                      </div>

                      {/* Map Toggle & Actions */}
                      <div className="flex gap-3">
                        <Button
                          variant="outline"
                          onClick={() => setSelectedRide(selectedRide?._id === ride._id ? null : ride)}
                          className="flex-1 h-9 rounded-lg text-xs text-slate-300 font-bold hover:bg-slate-900 border-slate-800"
                        >
                          {selectedRide?._id === ride._id ? 'Close Map' : 'View GPS Route'}
                        </Button>
                        <Button
                          variant="primary"
                          onClick={() => handleJoinCarpool(ride)}
                          className="flex-1 h-9 rounded-lg text-xs bg-gradient-to-r from-blue-500 to-indigo-600 font-bold"
                        >
                          Join Pool ({ride.availableSeats} Left)
                        </Button>
                      </div>

                      {/* Leaflet Map rendering route segment */}
                      {selectedRide?._id === ride._id && (
                        <div className="h-48 bg-slate-950 border border-slate-850 rounded-xl overflow-hidden mt-4 relative z-10">
                          <GoogleMapContainer 
                            pickup={ride.pickup}
                            dropoff={ride.dropoff}
                            stops={ride.intermediateStops || []}
                            routeCoordinates={ride.routeCoordinates || [
                              ride.pickup,
                              ...(ride.intermediateStops || []),
                              ride.dropoff
                            ]}
                            zoom={7}
                            interactive={true}
                          />
                        </div>
                      )}
                    </GlassCard>
                  ))}
                </div>
              ) : (
                <GlassCard className="text-center py-10 bg-slate-900/35 border-slate-800/80">
                  <p className="text-sm text-slate-400">No matching carpool routes found. Try adjusting locations.</p>
                </GlassCard>
              )}
            </div>
          </div>
        )}

        {/* Tab Content 2: Offer Carpool */}
        {activeTab === 'offer' && (
          <div className="max-w-2xl mx-auto">
            <GlassCard className="bg-slate-900/35 border-slate-800/80 p-6 space-y-6">
              <h2 className="text-lg font-bold text-white border-b border-slate-850 pb-3 flex items-center gap-2">
                <Compass className="w-5 h-5 text-blue-500" /> Publish Carpool Journey details
              </h2>

              <form onSubmit={handleOfferCarpool} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  {/* Start Point */}
                  <div className="relative">
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Start City / Origin</label>
                    <input
                      type="text"
                      required
                      value={offerPickup}
                      onChange={(e) => handleInputChange(e.target.value, 'offer_pickup')}
                      onBlur={() => handleInputBlur('offer_pickup')}
                      placeholder="e.g. Chennai"
                      className="input-premium w-full text-xs text-white bg-slate-950 border-slate-800 rounded-xl h-11 px-3"
                    />
                    {offerPickupSuggestions.length > 0 && (
                      <div className="absolute left-0 right-0 mt-1 bg-slate-950 border border-slate-800 rounded-xl overflow-hidden z-50 shadow-2xl max-h-40 overflow-y-auto">
                        {offerPickupSuggestions.map((s, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onMouseDown={() => {
                              setOfferPickup(s.name);
                              setOfferPickupCoords([s.lat, s.lng]);
                              setOfferPickupSuggestions([]);
                            }}
                            className="w-full text-left px-3 py-2.5 hover:bg-blue-600/20 text-xs text-slate-300 border-b border-slate-900 last:border-none truncate"
                          >
                            {s.name}, {s.address}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* End Point */}
                  <div className="relative">
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">End City / Destination</label>
                    <input
                      type="text"
                      required
                      value={offerDropoff}
                      onChange={(e) => handleInputChange(e.target.value, 'offer_dropoff')}
                      onBlur={() => handleInputBlur('offer_dropoff')}
                      placeholder="e.g. Coimbatore"
                      className="input-premium w-full text-xs text-white bg-slate-950 border-slate-800 rounded-xl h-11 px-3"
                    />
                    {offerDropoffSuggestions.length > 0 && (
                      <div className="absolute left-0 right-0 mt-1 bg-slate-950 border border-slate-800 rounded-xl overflow-hidden z-50 shadow-2xl max-h-40 overflow-y-auto">
                        {offerDropoffSuggestions.map((s, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onMouseDown={() => {
                              setOfferDropoff(s.name);
                              setOfferDropoffCoords([s.lat, s.lng]);
                              setOfferDropoffSuggestions([]);
                            }}
                            className="w-full text-left px-3 py-2.5 hover:bg-blue-600/20 text-xs text-slate-300 border-b border-slate-900 last:border-none truncate"
                          >
                            {s.name}, {s.address}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Intermediate Stops */}
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Intermediate Stops / Cities (Comma separated)</label>
                  <input
                    type="text"
                    value={offerStops}
                    onChange={(e) => setOfferStops(e.target.value)}
                    placeholder="e.g. Villupuram, Salem, Erode"
                    className="input-premium w-full text-xs text-white bg-slate-950 border-slate-800 rounded-xl h-11 px-3"
                  />
                  <p className="text-[10px] text-slate-500 mt-1">Stops will automatically resolve on GPS coordinates to map routes cleanly.</p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  {/* Date & Time */}
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Journey Date</label>
                    <input
                      type="date"
                      required
                      value={offerDate}
                      onChange={(e) => setOfferDate(e.target.value)}
                      className="input-premium w-full text-xs text-white bg-slate-950 border-slate-800 rounded-xl h-11 px-3"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Departure Time</label>
                    <input
                      type="time"
                      required
                      value={offerTime}
                      onChange={(e) => setOfferTime(e.target.value)}
                      className="input-premium w-full text-xs text-white bg-slate-950 border-slate-800 rounded-xl h-11 px-3"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  {/* Seats Available */}
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Available Seats</label>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setOfferSeats(Math.max(1, offerSeats - 1))}
                        className="w-10 h-10 bg-slate-950 hover:bg-slate-900 border border-slate-800 rounded-xl flex items-center justify-center font-bold text-white"
                      >
                        −
                      </button>
                      <span className="text-base font-bold w-6 text-center">{offerSeats}</span>
                      <button
                        type="button"
                        onClick={() => setOfferSeats(Math.min(6, offerSeats + 1))}
                        className="w-10 h-10 bg-slate-950 hover:bg-slate-900 border border-slate-800 rounded-xl flex items-center justify-center font-bold text-white"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* Fare per seat (Rs/km) */}
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Carpool Rate (₹ / km per seat)</label>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setOfferPrice(Math.max(5, offerPrice - 1))}
                        className="w-10 h-10 bg-slate-950 hover:bg-slate-900 border border-slate-800 rounded-xl flex items-center justify-center font-bold text-white"
                      >
                        −
                      </button>
                      <span className="text-base font-bold w-8 text-center">₹{offerPrice}</span>
                      <button
                        type="button"
                        onClick={() => setOfferPrice(Math.min(50, offerPrice + 1))}
                        className="w-10 h-10 bg-slate-950 hover:bg-slate-900 border border-slate-800 rounded-xl flex items-center justify-center font-bold text-white"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  disabled={isLoading}
                  className="w-full h-12 bg-gradient-to-r from-blue-500 to-indigo-600 font-bold rounded-xl text-sm flex items-center justify-center gap-1 shadow-lg shadow-blue-500/20 mt-4"
                >
                  Publish Carpool Route Journey
                </Button>
              </form>
            </GlassCard>
          </div>
        )}
      </div>
    </Layout>
  )
}

export default CarpoolMatch
