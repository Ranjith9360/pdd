import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Navigation, ArrowLeft, ArrowRight, Clock, Zap, Activity, Info, ChevronRight, Car, Shield, Star, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import API from '../utils/api';
import BottomNav from '../components/BottomNav';

// Popular Indian locations to recommend immediately on focus, similar to Rapido/Uber/Ola
const POPULAR_LOCATIONS = [
  { name: 'Coimbatore Airport (CJB)', address: 'Peelamedu, Coimbatore, Tamil Nadu', lat: 11.0300, lng: 77.0434 },
  { name: 'Coimbatore Junction (CBE)', address: 'Gopalapuram, Coimbatore, Tamil Nadu', lat: 11.0002, lng: 76.9672 },
  { name: 'Gandhipuram Bus Stand', address: 'Gandhipuram, Coimbatore, Tamil Nadu', lat: 11.0175, lng: 76.9678 },
  { name: 'Chennai Central Railway Station', address: 'Kannappar Thidal, Periyamet, Chennai, Tamil Nadu', lat: 13.0827, lng: 80.2707 },
  { name: 'Chennai International Airport (MAA)', address: 'Meenambakkam, Chennai, Tamil Nadu', lat: 12.9941, lng: 80.1709 },
  { name: 'Marina Beach', address: 'Triplicane, Chennai, Tamil Nadu', lat: 13.0475, lng: 80.2824 }
];

const PassengerDashboard = () => {
  const navigate = useNavigate();
  const [activeTier, setActiveTier] = useState('standard');
  const [isLoading, setIsLoading] = useState(false);
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      const user = JSON.parse(localStorage.getItem('user'));
      if (user?._id) {
        try {
          const { data } = await API.get(`/users/${user._id}`);
          setProfile(data);
        } catch (e) {
          console.error(e);
        }
      }
    };
    fetchProfile();
  }, []);

  // Search state
  const [pickupInput, setPickupInput] = useState('Chennai Central Station');
  const [pickupCoords, setPickupCoords] = useState([13.0827, 80.2707]);
  const [pickupSuggestions, setPickupSuggestions] = useState([]);

  const [dropoffInput, setDropoffInput] = useState('');
  const [dropoffCoords, setDropoffCoords] = useState(null);
  const [dropoffSuggestions, setDropoffSuggestions] = useState([]);

  // Timeout references for input search debouncing
  const pickupTimeoutRef = useRef(null);
  const dropoffTimeoutRef = useRef(null);
  const pickupInputRef = useRef(null);
  const dropoffInputRef = useRef(null);

  // Fetch location suggestions from Photon Komoot (Scalable, free, rate-limit free geocoder for OSM)
  const fetchSuggestions = async (query, target) => {
    if (!query || query.trim().length < 3) {
      // If query is empty or short, show popular recommendations immediately
      const formatted = POPULAR_LOCATIONS.map(item => ({
        name: item.name,
        address: item.address,
        lat: item.lat,
        lng: item.lng,
        isPopular: true
      }));
      if (target === 'pickup') setPickupSuggestions(formatted);
      else setDropoffSuggestions(formatted);
      return;
    }

    try {
      let searchQuery = query;
      const lowerQuery = query.toLowerCase();
      if (!lowerQuery.includes('india') && !lowerQuery.includes('tamil nadu')) {
        searchQuery = `${query}, Tamil Nadu, India`;
      }
      // Query Photon API with Coimbatore/Tamil Nadu bias coordinates (lat=11.0168, lon=76.9558)
      const response = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(searchQuery)}&limit=10&lat=11.0168&lon=76.9558`);
      const data = await response.json();
      
      const features = data.features || [];
      const formatted = features.map(item => {
        const props = item.properties || {};
        const coords = item.geometry?.coordinates || [0, 0]; // Photon returns [longitude, latitude]
        
        const name = props.name || query;
        // Build clean sub-address context (street, suburb/city/town, state)
        const cityOrTown = props.city || props.town || props.village || props.district || '';
        const street = props.street || '';
        const state = props.state || '';
        
        const addressParts = [street, cityOrTown, state].filter(p => p && p !== name);
        const address = addressParts.length > 0 ? addressParts.join(', ') : (props.country || 'India');

        return {
          name: name,
          address: address,
          lat: coords[1], // latitude
          lng: coords[0], // longitude
          isPopular: false
        };
      });

      if (target === 'pickup') setPickupSuggestions(formatted);
      else setDropoffSuggestions(formatted);
    } catch (error) {
      console.error('Error fetching suggestions from Photon:', error);
    }
  };

  // Debounced input change handler
  const handleLocationChange = (val, target) => {
    if (target === 'pickup') {
      setPickupInput(val);
      setPickupCoords(null); // Clear coordinates on text change to prevent stale coords
      
      if (pickupTimeoutRef.current) clearTimeout(pickupTimeoutRef.current);
      
      if (!val || val.trim().length < 3) {
        const formatted = POPULAR_LOCATIONS.map(item => ({
          name: item.name,
          address: item.address,
          lat: item.lat,
          lng: item.lng,
          isPopular: true
        }));
        setPickupSuggestions(formatted);
        return;
      }

      pickupTimeoutRef.current = setTimeout(() => {
        fetchSuggestions(val, 'pickup');
      }, 350); // 350ms debounce delay
    } else {
      setDropoffInput(val);
      setDropoffCoords(null); // Clear coordinates on text change to prevent stale coords
      
      if (dropoffTimeoutRef.current) clearTimeout(dropoffTimeoutRef.current);
      
      if (!val || val.trim().length < 3) {
        const formatted = POPULAR_LOCATIONS.map(item => ({
          name: item.name,
          address: item.address,
          lat: item.lat,
          lng: item.lng,
          isPopular: true
        }));
        setDropoffSuggestions(formatted);
        return;
      }

      dropoffTimeoutRef.current = setTimeout(() => {
        fetchSuggestions(val, 'dropoff');
      }, 350); // 350ms debounce delay
    }
  };

  // Show popular locations list immediately when input is focused
  const handleInputFocus = (target) => {
    const val = target === 'pickup' ? pickupInput : dropoffInput;
    if (!val || val.trim().length < 3) {
      const formatted = POPULAR_LOCATIONS.map(item => ({
        name: item.name,
        address: item.address,
        lat: item.lat,
        lng: item.lng,
        isPopular: true
      }));
      if (target === 'pickup') setPickupSuggestions(formatted);
      else setDropoffSuggestions(formatted);
    } else {
      fetchSuggestions(val, target);
    }
  };

  // Handle blur with slight timeout to allow click to trigger first
  const handleInputBlur = (target) => {
    setTimeout(() => {
      if (target === 'pickup') setPickupSuggestions([]);
      else setDropoffSuggestions([]);
    }, 250);
  };

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (pickupTimeoutRef.current) clearTimeout(pickupTimeoutRef.current);
      if (dropoffTimeoutRef.current) clearTimeout(dropoffTimeoutRef.current);
    };
  }, []);

  // Bind Google Places Autocomplete dynamically
  useEffect(() => {
    const initAutocomplete = () => {
      if (window.google && window.google.maps && window.google.maps.places) {
        if (pickupInputRef.current) {
          const autocomplete = new window.google.maps.places.Autocomplete(pickupInputRef.current, {
            componentRestrictions: { country: 'in' }
          });
          autocomplete.addListener('place_changed', () => {
            const place = autocomplete.getPlace();
            if (place.geometry && place.geometry.location) {
              setPickupInput(place.formatted_address || place.name);
              setPickupCoords([place.geometry.location.lat(), place.geometry.location.lng()]);
            }
          });
        }

        if (dropoffInputRef.current) {
          const autocomplete = new window.google.maps.places.Autocomplete(dropoffInputRef.current, {
            componentRestrictions: { country: 'in' }
          });
          autocomplete.addListener('place_changed', () => {
            const place = autocomplete.getPlace();
            if (place.geometry && place.geometry.location) {
              setDropoffInput(place.formatted_address || place.name);
              setDropoffCoords([place.geometry.location.lat(), place.geometry.location.lng()]);
            }
          });
        }
      }
    };

    if (window.google && window.google.maps) {
      initAutocomplete();
      return;
    }

    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';
    if (!apiKey || apiKey === 'YOUR_GOOGLE_MAPS_API_KEY' || apiKey.trim() === '') {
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
      script.onload = initAutocomplete;
      document.head.appendChild(script);
    } else {
      const interval = setInterval(() => {
        if (window.google && window.google.maps) {
          initAutocomplete();
          clearInterval(interval);
        }
      }, 300);
      return () => clearInterval(interval);
    }
  }, []);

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

  const distance = pickupCoords && dropoffCoords ? calculateHaversineDistance(pickupCoords, dropoffCoords) : 0;
  const eta = distance > 0 ? Math.max(5, Math.round(distance * 2)) : 0;

  const displayDistance = distance > 0 ? parseFloat(distance.toFixed(1)) : 12;
  const displayEta = distance > 0 ? eta : 18;

  // Rate structures per tier per requests
  const rates = {
    economy: 14,
    standard: 20, // ₹20/km
    premium: 28,
    xl: 24
  };

  const getFareForTier = (tierId) => {
    const dist = distance > 0 ? distance : 12;
    const base = 50;
    const perKm = rates[tierId] || 20;
    return Math.round(base + dist * perKm);
  };

  const vehicleTiers = [
    { id: 'economy', name: 'Economy', price: `₹${getFareForTier('economy')}`, eta: '3 min', seats: 4, icon: <Car className="w-6 h-6 text-blue-400" />, desc: 'Affordable, everyday rides' },
    { id: 'standard', name: 'Standard', price: `₹${getFareForTier('standard')}`, eta: '2 min', seats: 4, icon: <Car className="w-6 h-6 text-indigo-400" />, desc: 'Modern cars with top drivers' },
    { id: 'premium', name: 'Premium', price: `₹${getFareForTier('premium')}`, eta: '5 min', seats: 4, icon: <Car className="w-6 h-6 text-purple-400" />, desc: 'High-end luxury vehicles' },
    { id: 'xl', name: 'XL', price: `₹${getFareForTier('xl')}`, eta: '4 min', seats: 6, icon: <Users className="w-6 h-6 text-orange-400" />, desc: 'SUVs for large groups' }
  ];

  const handleBooking = async () => {
    if (!pickupInput.trim() || !dropoffInput.trim()) {
      return toast.error('Please specify both pickup and dropoff points');
    }

    setIsLoading(true);
    try {
      let finalPickupCoords = pickupCoords;
      let finalDropoffCoords = dropoffCoords;

      // Geocode pickup if coordinates are missing
      if (!finalPickupCoords) {
        try {
          const res = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(pickupInput)}&limit=1&lat=11.0168&lon=76.9558`);
          const data = await res.json();
          if (data.features && data.features.length > 0) {
            const coords = data.features[0].geometry.coordinates;
            finalPickupCoords = [coords[1], coords[0]];
          } else {
            finalPickupCoords = [11.0002, 76.9672]; // Coimbatore Junction fallback
          }
        } catch (e) {
          finalPickupCoords = [11.0002, 76.9672];
        }
      }

      // Geocode dropoff if coordinates are missing
      if (!finalDropoffCoords) {
        try {
          const res = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(dropoffInput)}&limit=1&lat=11.0168&lon=76.9558`);
          const data = await res.json();
          if (data.features && data.features.length > 0) {
            const coords = data.features[0].geometry.coordinates;
            finalDropoffCoords = [coords[1], coords[0]];
          } else {
            finalDropoffCoords = [11.0175, 76.9678]; // Gandhipuram Bus Stand fallback
          }
        } catch (e) {
          finalDropoffCoords = [11.0175, 76.9678];
        }
      }

      const user = JSON.parse(localStorage.getItem('user'));
      const selectedTier = vehicleTiers.find(t => t.id === activeTier);
      
      // Calculate final actual distance and fare
      const finalDist = calculateHaversineDistance(finalPickupCoords, finalDropoffCoords);
      const distToUse = finalDist > 0 ? finalDist : 12;
      const base = 50;
      const perKm = rates[activeTier] || 20;
      const calculatedFare = Math.round(base + distToUse * perKm);
      
      const rideData = {
        passengerId: user?._id,
        pickup: { 
          address: pickupInput, 
          lat: finalPickupCoords[0], 
          lng: finalPickupCoords[1] 
        },
        dropoff: { 
          address: dropoffInput, 
          lat: finalDropoffCoords[0], 
          lng: finalDropoffCoords[1] 
        },
        fare: calculatedFare,
        distance: parseFloat(distToUse.toFixed(1)),
        type: 'on-demand'
      };

      const response = await API.post('/rides', rideData);
      const ride = response.data;
      toast.success('Ride booked successfully!');
      navigate('/booking-confirmation', {
        state: {
          ride,
          tier: selectedTier.name,
        },
      });
    } catch (error) {
      toast.error('Booking failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0f111a] text-slate-100 pb-32">
      {/* Header */}
      <header className="px-6 py-8 flex items-center gap-4">
        <button onClick={() => navigate('/app-home')} className="p-3 bg-slate-900 border border-slate-800 rounded-2xl hover:bg-slate-800 transition-colors">
          <ArrowLeft className="w-5 h-5 text-white" />
        </button>
        <h1 className="text-2xl font-extrabold tracking-tight">Book Your Ride</h1>
      </header>

      {/* Premium Stats & Wallet Bar */}
      {profile && (
        <section className="px-6 mb-6 grid grid-cols-2 gap-4">
          <div 
            onClick={() => navigate('/wallet')}
            className="bg-slate-900/40 border border-slate-800 p-4 rounded-[2rem] flex items-center gap-3 cursor-pointer hover:border-blue-500/30 transition-all text-left"
          >
            <div className="bg-blue-600/10 p-2 rounded-xl text-blue-400">
              <Zap className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Wallet Balance</p>
              <p className="text-sm font-black text-white mt-0.5">₹{profile.wallet?.balance ?? 500}</p>
            </div>
          </div>
          <div 
            onClick={() => navigate('/profile')}
            className="bg-slate-900/40 border border-slate-800 p-4 rounded-[2rem] flex items-center gap-3 cursor-pointer hover:border-emerald-500/30 transition-all text-left"
          >
            <div className="bg-emerald-600/10 p-2 rounded-xl text-emerald-400">
              <Shield className="w-4 h-4 animate-pulse" />
            </div>
            <div>
              <p className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">CO₂ Rank</p>
              <p className="text-xs font-bold text-emerald-400 truncate mt-0.5">
                {profile.sustainability?.co2SavedKg ? `${profile.sustainability.co2SavedKg}kg Saved` : 'Eco Cadet'}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Route Selection */}
      <section className="px-6 mb-8">
        <div className="bg-slate-900/40 backdrop-blur-xl border border-slate-800 rounded-[2.5rem] p-6 space-y-4">
          <div className="relative">
            <div className="absolute left-[13px] top-10 bottom-10 w-0.5 bg-slate-700/50"></div>
            
            {/* Pickup Input Group */}
            <div className="flex items-center gap-4 relative z-35">
              <div className="w-7 h-7 rounded-full bg-green-500/20 border-2 border-green-500 flex items-center justify-center shrink-0">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              </div>
              <div className="flex-1 relative">
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">Pickup location</p>
                <input 
                  type="text" 
                  ref={pickupInputRef}
                  value={pickupInput}
                  onChange={(e) => handleLocationChange(e.target.value, 'pickup')}
                  onFocus={() => handleInputFocus('pickup')}
                  onBlur={() => handleInputBlur('pickup')}
                  className="bg-transparent border-none p-0 text-white font-bold placeholder:text-slate-600 focus:ring-0 w-full text-sm"
                  placeholder="Enter pickup address..."
                />
                
                {pickupSuggestions.length > 0 && (
                  <div className="absolute left-0 right-0 mt-2 bg-slate-950/98 border border-slate-800 rounded-2xl overflow-hidden z-50 shadow-2xl backdrop-blur-xl max-h-56 overflow-y-auto">
                    <div className="px-4 py-2 border-b border-slate-850 text-[10px] text-slate-500 font-bold uppercase tracking-wider bg-slate-900/50">
                      {pickupSuggestions[0].isPopular ? '📍 Popular Locations' : '🔍 Search Results'}
                    </div>
                    {pickupSuggestions.map((s, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onMouseDown={() => {
                          setPickupInput(s.name);
                          setPickupCoords([s.lat, s.lng]);
                          setPickupSuggestions([]);
                        }}
                        className="w-full text-left px-4 py-3 hover:bg-blue-600/20 flex items-start gap-3 border-b border-slate-850 last:border-none transition-colors"
                      >
                        <MapPin className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-slate-200 text-xs truncate">{s.name}</p>
                          <p className="text-[10px] text-slate-400 truncate mt-0.5">{s.address}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="h-4"></div>

            {/* Dropoff Input Group */}
            <div className="flex items-center gap-4 relative z-25">
              <div className="w-7 h-7 rounded-full bg-blue-500/20 border-2 border-blue-500 flex items-center justify-center shrink-0">
                <Navigation className="w-3 h-3 text-blue-500" />
              </div>
              <div className="flex-1 relative">
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">Drop-off location</p>
                <input 
                  type="text" 
                  ref={dropoffInputRef}
                  value={dropoffInput}
                  onChange={(e) => handleLocationChange(e.target.value, 'dropoff')}
                  onFocus={() => handleInputFocus('dropoff')}
                  onBlur={() => handleInputBlur('dropoff')}
                  className="bg-transparent border-none p-0 text-white font-bold placeholder:text-slate-600 focus:ring-0 w-full text-sm"
                  placeholder="Enter dropoff destination..."
                />

                {dropoffSuggestions.length > 0 && (
                  <div className="absolute left-0 right-0 mt-2 bg-slate-950/98 border border-slate-800 rounded-2xl overflow-hidden z-50 shadow-2xl backdrop-blur-xl max-h-56 overflow-y-auto">
                    <div className="px-4 py-2 border-b border-slate-850 text-[10px] text-slate-500 font-bold uppercase tracking-wider bg-slate-900/50">
                      {dropoffSuggestions[0].isPopular ? '📍 Popular Locations' : '🔍 Search Results'}
                    </div>
                    {dropoffSuggestions.map((s, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onMouseDown={() => {
                          setDropoffInput(s.name);
                          setDropoffCoords([s.lat, s.lng]);
                          setDropoffSuggestions([]);
                        }}
                        className="w-full text-left px-4 py-3 hover:bg-blue-600/20 flex items-start gap-3 border-b border-slate-850 last:border-none transition-colors"
                      >
                        <MapPin className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-slate-200 text-xs truncate">{s.name}</p>
                          <p className="text-[10px] text-slate-400 truncate mt-0.5">{s.address}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
            
            <div className="pt-4 border-t border-slate-800/50 mt-2 flex items-center gap-2">
               <Info className="w-3 h-3 text-blue-400" />
               <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Supports city-to-city commuting routes</p>
            </div>
          </div>
        </div>
      </section>

      {/* Traffic Optimization Bar */}
      <section className="px-6 mb-8">
        <div className="flex gap-4">
          <div className="flex-1 bg-green-500/10 border border-green-500/20 p-4 rounded-3xl flex flex-col items-center justify-center gap-1 group hover:bg-green-500/20 transition-all">
            <Activity className="w-5 h-5 text-green-400 group-hover:scale-110 transition-transform" />
            <span className="text-xs font-bold text-green-400">Low</span>
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-tighter">Traffic</span>
          </div>
          <div className="flex-1 bg-blue-500/10 border border-blue-500/20 p-4 rounded-3xl flex flex-col items-center justify-center gap-1 group hover:bg-blue-500/20 transition-all">
            <Zap className="w-5 h-5 text-blue-400 group-hover:scale-110 transition-transform" />
            <span className="text-xs font-bold text-white">{displayDistance} km</span>
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-tighter">Distance</span>
          </div>
          <div className="flex-1 bg-purple-500/10 border border-purple-500/20 p-4 rounded-3xl flex flex-col items-center justify-center gap-1 group hover:bg-purple-500/20 transition-all">
            <Clock className="w-5 h-5 text-purple-400 group-hover:scale-110 transition-transform" />
            <span className="text-xs font-bold text-white">{displayEta} min</span>
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-tighter">ETA</span>
          </div>
        </div>
      </section>

      {/* Select Vehicle Tier */}
      <section className="px-6 mb-8">
        <h3 className="text-lg font-bold text-white mb-6">Select Vehicle</h3>
        <div className="space-y-4">
          {vehicleTiers.map((tier) => (
            <button 
              key={tier.id}
              onClick={() => setActiveTier(tier.id)}
              className={`w-full text-left p-5 rounded-3xl border-2 transition-all duration-300 relative overflow-hidden group ${
                activeTier === tier.id 
                  ? 'bg-blue-600/10 border-blue-500 shadow-xl shadow-blue-500/10' 
                  : 'bg-slate-900/40 border-slate-800/50 hover:border-slate-700'
              }`}
            >
              {activeTier === tier.id && (
                <div className="absolute right-0 top-0 p-4 opacity-10">
                   <Zap className="w-16 h-16 text-blue-500" />
                </div>
              )}
              
              <div className="flex items-center justify-between relative z-10">
                <div className="flex items-center gap-5">
                  <div className={`p-4 rounded-2xl transition-colors ${activeTier === tier.id ? 'bg-blue-500/20' : 'bg-slate-800'}`}>
                    {tier.icon}
                  </div>
                  <div>
                    <h4 className="font-bold text-white group-hover:text-blue-400 transition-colors">{tier.name}</h4>
                    <p className="text-xs text-slate-500 font-bold flex items-center gap-2 mt-1">
                      <Users className="w-3 h-3" /> {tier.seats} seats • {tier.eta}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xl font-black text-white">{tier.price}</p>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Estimated</p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Bottom Fixed Button */}
      <div className="fixed bottom-32 left-6 right-6 z-40">
        <button 
          onClick={handleBooking}
          disabled={isLoading}
          className="w-full btn-primary h-16 text-lg group overflow-hidden disabled:opacity-50"
        >
          <span className="relative z-10 flex items-center gap-3">
             {isLoading ? 'Booking...' : 'Confirm Booking'} <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
          </span>
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity"></div>
        </button>
      </div>

      <BottomNav />
    </div>
  );
};

export default PassengerDashboard;
