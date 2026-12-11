import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Car, MapPin, Zap, Users, Shield, ArrowRight, Star, Leaf, DollarSign, Clock, ShieldCheck, Compass, HelpCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { 
  HeroRouteVisual, LiveStats, InteractiveMap, SmartMatchingStepper, 
  RideComparison, CostSavingsChart, EcoDashboardWidget, SmartSafetyPanel, 
  FareEstimatorPanel, DashboardSimulator, FloatingChatBot 
} from '../components/Landing/RedesignWidgets';

const LandingPage = () => {
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);

  // Estimator State
  const [pickup, setPickup] = useState('');
  const [dropoff, setDropoff] = useState('');
  const [selectedVehicle, setSelectedVehicle] = useState('comfort');
  const [estimate, setEstimate] = useState(null);
  const [rideDate, setRideDate] = useState(new Date().toISOString().split('T')[0]);
  const [rideTime, setRideTime] = useState('09:00');

  const LOCATION_COORDINATES = {
    'Chennai Central Station': { lat: 13.0827, lng: 80.2707 },
    'Chennai International Airport (MAA)': { lat: 12.9941, lng: 80.1709 },
    'SRM Institute of Science and Technology, Kattankulathur': { lat: 12.8230, lng: 80.0444 },
    'VIT University, Vellore Campus': { lat: 12.9692, lng: 79.1559 },
    'Coimbatore Junction (CBE)': { lat: 11.0002, lng: 76.9672 },
    'Coimbatore Airport (CJB)': { lat: 11.0300, lng: 77.0434 },
    'Madurai Junction Railway Station': { lat: 9.9192, lng: 78.1091 },
    'Trichy Central Bus Stand': { lat: 10.7905, lng: 78.6946 },
    'Salem Junction Railway Station': { lat: 11.6669, lng: 78.1215 },
    'Tirunelveli Junction': { lat: 8.7180, lng: 77.7126 },
    'Thanjavur Old Bus Stand': { lat: 10.7854, lng: 79.1378 },
    'Erode Junction Railway Station': { lat: 11.3414, lng: 77.7172 },
    'Tiruppur Railway Station': { lat: 11.1114, lng: 77.3484 },
    'Kanyakumari Sunset View Point': { lat: 8.0793, lng: 77.5512 },
    'Vellore Bypass Stop': { lat: 12.9349, lng: 79.1469 },
    'Ooty Centenary Lake': { lat: 11.4102, lng: 76.6950 },
    'Kodaikanal Star Lake': { lat: 10.2319, lng: 77.4897 },
    'Chidambaram Natarajar Temple': { lat: 11.3995, lng: 79.6935 },
    'Rameswaram Temple Corridor': { lat: 9.2881, lng: 79.3174 },
    'Hosur Bus Stand Stop': { lat: 12.7409, lng: 77.8253 },
    'Kanchipuram Silk Saree Hub': { lat: 12.8387, lng: 79.7016 }
  };

  const POPULAR_LOCATIONS = Object.keys(LOCATION_COORDINATES);

  const [pickupSuggestions, setPickupSuggestions] = useState([]);
  const [dropoffSuggestions, setDropoffSuggestions] = useState([]);
  const [showPickupDropdown, setShowPickupDropdown] = useState(false);
  const [showDropoffDropdown, setShowDropoffDropdown] = useState(false);

  const handlePickupChange = (val) => {
    setPickup(val);
    if (val.trim().length > 0) {
      const filtered = POPULAR_LOCATIONS.filter(item => 
        item.toLowerCase().includes(val.toLowerCase())
      );
      setPickupSuggestions(filtered);
      setShowPickupDropdown(true);
    } else {
      setPickupSuggestions(POPULAR_LOCATIONS.slice(0, 5));
      setShowPickupDropdown(true);
    }
  };

  const handleDropoffChange = (val) => {
    setDropoff(val);
    if (val.trim().length > 0) {
      const filtered = POPULAR_LOCATIONS.filter(item => 
        item.toLowerCase().includes(val.toLowerCase())
      );
      setDropoffSuggestions(filtered);
      setShowDropoffDropdown(true);
    } else {
      setDropoffSuggestions(POPULAR_LOCATIONS.slice(0, 5));
      setShowDropoffDropdown(true);
    }
  };

  // Driver Earnings Calculator State
  const [hoursPerWeek, setHoursPerWeek] = useState(25);

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      setIsAuthenticated(true);
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('authToken');
    setIsAuthenticated(false);
    setUser(null);
    toast.success('Logged out successfully');
  };

  // Dynamic Fare Estimator Formula
  useEffect(() => {
    if (pickup.trim().length > 3 && dropoff.trim().length > 3) {
      let distance = 15.0; // fallback default
      const pCoord = LOCATION_COORDINATES[pickup];
      const dCoord = LOCATION_COORDINATES[dropoff];
      
      if (pCoord && dCoord) {
        // Haversine formula calculation
        const R = 6371; // km
        const dLat = (dCoord.lat - pCoord.lat) * Math.PI / 180;
        const dLon = (dCoord.lng - pCoord.lng) * Math.PI / 180;
        const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                  Math.cos(pCoord.lat * Math.PI / 180) * Math.cos(dCoord.lat * Math.PI / 180) *
                  Math.sin(dLon/2) * Math.sin(dLon/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        distance = R * c;
      } else {
        // Fallback deterministic distance based on name length if custom location typed
        const combinedLength = pickup.trim().length + dropoff.trim().length;
        distance = Math.max(5.0, Math.min(350.0, (combinedLength * 4) + (combinedLength % 19)));
      }

      const eta = Math.round(distance * 1.5 + 5); // 1.5 min per km on highway + 5 min delay
      
      const rates = {
        economy: 9,
        comfort: 14,
        premium: 22,
        carpool: 6
      };
      
      const baseFare = 45;
      const pricePerKm = rates[selectedVehicle] || 14;
      const rawFare = baseFare + (distance * pricePerKm);
      const fare = Math.round(rawFare);

      // Environmental impact (CO2 saved by carpooling vs standard driving)
      const co2Saved = selectedVehicle === 'carpool' 
        ? (distance * 0.18).toFixed(1) 
        : (distance * 0.05).toFixed(1);

      setEstimate({
        distance: distance.toFixed(1),
        eta,
        fare,
        co2Saved
      });
    } else {
      setEstimate(null);
    }
  }, [pickup, dropoff, selectedVehicle]);

  // Driver Earnings Formula: Average ₹280/hr gross, 22% fuel/maintenance cost
  const grossEarnings = hoursPerWeek * 280;
  const netEarnings = Math.round(grossEarnings * 0.78);
  const monthlyEarnings = Math.round(netEarnings * 4.3);

  const handleEstimateBooking = () => {
    if (!pickup.trim() || !dropoff.trim()) {
      toast.error('Please enter pickup and dropoff locations to book');
      return;
    }

    const bookingState = {
      pickup,
      dropoff,
      vehicleType: selectedVehicle,
      estimatedFare: estimate?.fare || 50,
      estimatedDistance: estimate?.distance || 5,
      date: rideDate,
      time: rideTime
    };

    if (isAuthenticated) {
      navigate('/ride-booking', { state: bookingState });
    } else {
      toast.success('Log in to finalize your booking');
      navigate('/login', { state: { redirect: '/ride-booking', bookingData: bookingState } });
    }
  };

  return (
    <div className="min-h-screen bg-[#070913] text-slate-100 font-sans selection:bg-blue-600/30 overflow-x-hidden">
      {/* Decorative Blur Backgrounds */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none -z-10" />
      <div className="absolute top-1/3 right-10 w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-[140px] pointer-events-none -z-10" />
      <div className="absolute bottom-10 left-10 w-[400px] h-[400px] bg-emerald-600/5 rounded-full blur-[100px] pointer-events-none -z-10" />

      {/* Navigation Header */}
      <nav className="sticky top-0 z-50 bg-[#070913]/70 backdrop-blur-xl border-b border-white/5 px-6 py-4 transition-all">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <div className="bg-gradient-to-r from-blue-500 to-indigo-600 p-2.5 rounded-2xl shadow-lg shadow-blue-500/20">
              <Compass className="w-6 h-6 text-white animate-spin-slow" />
            </div>
            <div>
              <span className="text-2xl font-black tracking-tight text-white">RouteShare <span className="text-blue-500">AI</span></span>
              <span className="block text-[8px] text-slate-500 font-bold uppercase tracking-widest leading-none">Smart Route Carpooling</span>
            </div>
          </Link>

          {/* Nav Links */}
          <div className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-300">
            <a href="#features" className="hover:text-blue-400 transition-colors">Features</a>
            <a href="#estimator" className="hover:text-blue-400 transition-colors">Fare Estimator</a>
            <a href="#drivers" className="hover:text-blue-400 transition-colors">Drive & Earn</a>
            <a href="#testimonials" className="hover:text-blue-400 transition-colors">Testimonials</a>
          </div>

          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <div className="flex items-center gap-4">
                <Link to={user?.role === 'driver' ? '/dashboard/driver' : '/dashboard/passenger'} className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold shadow-lg shadow-blue-500/20 transition-all">
                  Dashboard <ArrowRight className="w-4 h-4" />
                </Link>
                <button onClick={handleLogout} className="px-5 py-2.5 rounded-2xl border border-slate-800 text-slate-300 text-sm font-bold hover:bg-slate-900 transition-all">
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link to="/login" className="px-5 py-2.5 text-slate-300 text-sm font-semibold hover:text-white transition-colors">
                  Login
                </Link>
                <Link to="/register" className="px-6 py-2.5 rounded-2xl bg-gradient-to-r from-blue-500 to-indigo-600 text-white text-sm font-bold shadow-lg shadow-blue-500/15 hover:shadow-blue-500/30 transition-all">
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="px-6 pt-16 pb-20 max-w-7xl mx-auto grid lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-7 space-y-8 text-left">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/20 text-xs font-bold text-blue-400 uppercase tracking-widest">
            <Zap className="w-4 h-4" /> AI-Driven Route Commutes
          </div>
          
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black text-white leading-tight tracking-tight">
            RouteShare <span className="text-blue-500">AI</span><br />
            <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-emerald-400 bg-clip-text text-transparent">Smart Carpool.</span>
          </h1>
          
          <p className="text-lg text-slate-400 max-w-xl leading-relaxed">
            An intelligent carpooling platform that matches passengers based on the <strong>driver's actual route path</strong> instead of just origin/destination coordinates. Open your route and pick up passengers directly along the way.
          </p>

          <div className="flex flex-wrap gap-4 pt-2">
            <a href="#estimator" className="px-8 py-4.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-xl shadow-blue-500/20 transition-all flex items-center gap-2 group">
              Estimate Your Route <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </a>
            <Link to="/register?role=driver" className="px-8 py-4.5 rounded-2xl border border-slate-800 text-slate-200 font-bold hover:bg-slate-900 transition-all">
              Apply to Drive
            </Link>
          </div>

          <div className="grid grid-cols-3 gap-6 pt-6 border-t border-slate-900">
            <div>
              <p className="text-3xl font-black text-white">4.9★</p>
              <p className="text-xs text-slate-500 uppercase tracking-wider font-bold mt-1">App Store Rating</p>
            </div>
            <div>
              <p className="text-3xl font-black text-white">2.5M+</p>
              <p className="text-xs text-slate-500 uppercase tracking-wider font-bold mt-1">Trips Completed</p>
            </div>
            <div>
              <p className="text-3xl font-black text-white">180 Tons</p>
              <p className="text-xs text-slate-500 uppercase tracking-wider font-bold mt-1">CO₂ Emissions Saved</p>
            </div>
          </div>
        </div>

        {/* Hero Interactive Widget / Visual */}
        <div className="lg:col-span-5 relative">
          <div className="absolute inset-0 bg-blue-500/20 rounded-[3rem] blur-3xl -z-10 transform scale-95" />
          <HeroRouteVisual />
        </div>
      </section>

      {/* Live Stats Ticker */}
      <section className="max-w-7xl mx-auto px-6 py-4">
        <LiveStats />
      </section>

      {/* Interactive Map Radar */}
      <section className="max-w-7xl mx-auto px-6 py-8">
        <InteractiveMap />
      </section>

      {/* Smart Matching Stepper */}
      <section className="max-w-7xl mx-auto px-6 py-8">
        <SmartMatchingStepper />
      </section>

      {/* Ride Comparison Deck */}
      <section className="max-w-7xl mx-auto px-6 py-8">
        <RideComparison />
      </section>

      {/* Cost Savings Analytics */}
      <section className="max-w-7xl mx-auto px-6 py-8">
        <CostSavingsChart />
      </section>

      {/* Eco Sustainability & Gamification */}
      <section className="max-w-7xl mx-auto px-6 py-8">
        <EcoDashboardWidget />
      </section>

      {/* Smart Safety Controls */}
      <section className="max-w-7xl mx-auto px-6 py-8">
        <SmartSafetyPanel />
      </section>

      {/* Interactive Live Dashboard Switcher */}
      <section className="max-w-7xl mx-auto px-6 py-8">
        <DashboardSimulator />
      </section>

      {/* Core Features Grid */}
      <section id="features" className="px-6 py-20 bg-slate-950/40 border-y border-white/5">
        <div className="max-w-7xl mx-auto text-center space-y-4 mb-16">
          <p className="text-xs font-bold text-blue-400 uppercase tracking-widest">Built for modern commuters</p>
          <h2 className="text-3xl sm:text-4xl font-black text-white">Commuting Redefined by Intelligence</h2>
          <p className="text-slate-400 max-w-lg mx-auto text-sm">
            Everything you need for a cheaper, faster, and exponentially safer daily commute in one interface.
          </p>
        </div>

        <div className="max-w-7xl mx-auto grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Card 1 */}
          <div className="bg-slate-900/30 border border-slate-800/80 p-6 rounded-3xl space-y-4 hover:border-blue-500/30 hover:bg-slate-900/60 transition-all duration-300 group">
            <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-400 group-hover:scale-110 transition-transform">
              <Zap className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">AI-Optimized Routes</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Avoid gridlocks completely. Our routing engine analyzes live traffic patterns to deliver lightning-fast commutes.
            </p>
          </div>

          {/* Card 2 */}
          <div className="bg-slate-900/30 border border-slate-800/80 p-6 rounded-3xl space-y-4 hover:border-indigo-500/30 hover:bg-slate-900/60 transition-all duration-300 group">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 group-hover:scale-110 transition-transform">
              <Users className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Eco Carpooling</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Instantly pair with riders commuting along your path. Split costs dynamically and reduce your individual carbon footprint.
            </p>
          </div>

          {/* Card 3 */}
          <div className="bg-slate-900/30 border border-slate-800/80 p-6 rounded-3xl space-y-4 hover:border-emerald-500/30 hover:bg-slate-900/60 transition-all duration-300 group">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Safety Network</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Background-checked professional drivers, dual-way reviews, SOS buttons, and live route sharing with contacts.
            </p>
          </div>

          {/* Card 4 */}
          <div className="bg-slate-900/30 border border-slate-800/80 p-6 rounded-3xl space-y-4 hover:border-purple-500/30 hover:bg-slate-900/60 transition-all duration-300 group">
            <div className="w-12 h-12 rounded-2xl bg-purple-500/10 flex items-center justify-center text-purple-400 group-hover:scale-110 transition-transform">
              <DollarSign className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Fair Pricing</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              No astronomical surge multipliers. Get locked-in prices, transparent distance breakdowns, and zero surprise fees.
            </p>
          </div>
        </div>
      </section>

      {/* Interactive Fare Estimator Section */}
      <section id="estimator" className="px-6 py-20 max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 space-y-6 text-left">
            <p className="text-xs font-bold text-blue-400 uppercase tracking-widest">Transparent Pricing</p>
            <h2 className="text-3xl sm:text-4xl font-black text-white leading-tight">Calculate Your Savings Instantly</h2>
            <p className="text-slate-400 text-sm leading-relaxed">
              Enter your route coordinates to calculate accurate real-time fare estimates. Select different tiers to find the commute style that fits your budget.
            </p>
            
            <div className="space-y-4 pt-2">
              <div className="flex gap-3">
                <div className="bg-blue-500/10 text-blue-400 p-2 rounded-xl h-10 w-10 flex items-center justify-center shrink-0">
                  <Car className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-bold text-slate-200 text-sm">Flexible Vehicle Tiers</p>
                  <p className="text-xs text-slate-400">Choose from Budget Carpools to premium luxury sedans.</p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="bg-emerald-500/10 text-emerald-400 p-2 rounded-xl h-10 w-10 flex items-center justify-center shrink-0">
                  <Leaf className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-bold text-slate-200 text-sm">Carbon Footprint Logging</p>
                  <p className="text-xs text-slate-400">Monitor kilograms of carbon emissions avoided with every trip.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="bg-slate-900/40 border border-slate-800 rounded-[2.5rem] p-8 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-5">
                 <Compass className="w-32 h-32 text-blue-500" />
              </div>

              <h3 className="text-xl font-bold text-white mb-6 text-left">Live Ride Estimator</h3>
              
              <div className="space-y-4 mb-6">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="relative text-left z-40">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Pickup Location</label>
                    <div className="relative">
                      <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                      <input 
                        type="text" 
                        placeholder="e.g. Chennai Central" 
                        value={pickup}
                        onChange={(e) => handlePickupChange(e.target.value)}
                        onFocus={() => {
                          if (pickup.trim().length === 0) setPickupSuggestions(POPULAR_LOCATIONS.slice(0, 5));
                          setShowPickupDropdown(true);
                        }}
                        onBlur={() => setTimeout(() => setShowPickupDropdown(false), 250)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-2xl pl-11 pr-4 py-3.5 text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-sm"
                      />
                    </div>

                    {showPickupDropdown && pickupSuggestions.length > 0 && (
                      <div className="absolute left-0 right-0 mt-2 bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden z-[999] shadow-2xl max-h-48 overflow-y-auto">
                        {pickupSuggestions.map((s, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onMouseDown={() => {
                              setPickup(s);
                              setShowPickupDropdown(false);
                            }}
                            className="w-full text-left px-4 py-3 hover:bg-blue-600/20 text-xs text-slate-350 border-b border-slate-900 last:border-none transition-colors block"
                          >
                            📍 {s}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="relative text-left z-30">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Dropoff Location</label>
                    <div className="relative">
                      <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                      <input 
                        type="text" 
                        placeholder="e.g. Marina Beach" 
                        value={dropoff}
                        onChange={(e) => handleDropoffChange(e.target.value)}
                        onFocus={() => {
                          if (dropoff.trim().length === 0) setDropoffSuggestions(POPULAR_LOCATIONS.slice(0, 5));
                          setShowDropoffDropdown(true);
                        }}
                        onBlur={() => setTimeout(() => setShowDropoffDropdown(false), 250)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-2xl pl-11 pr-4 py-3.5 text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-sm"
                      />
                    </div>

                    {showDropoffDropdown && dropoffSuggestions.length > 0 && (
                      <div className="absolute left-0 right-0 mt-2 bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden z-[999] shadow-2xl max-h-48 overflow-y-auto">
                        {dropoffSuggestions.map((s, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onMouseDown={() => {
                              setDropoff(s);
                              setShowDropoffDropdown(false);
                            }}
                            className="w-full text-left px-4 py-3 hover:bg-blue-600/20 text-xs text-slate-350 border-b border-slate-900 last:border-none transition-colors block"
                          >
                            📍 {s}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Date & Time Picker */}
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="relative text-left z-20">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Departure Date</label>
                    <input 
                      type="date" 
                      value={rideDate}
                      onChange={(e) => setRideDate(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-4 py-3.5 text-white placeholder:text-slate-650 focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-sm"
                    />
                  </div>

                  <div className="relative text-left z-20">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Departure Time</label>
                    <input 
                      type="time" 
                      value={rideTime}
                      onChange={(e) => setRideTime(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-4 py-3.5 text-white placeholder:text-slate-650 focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-sm"
                    />
                  </div>
                </div>

                <div className="text-left">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">Choose Ride Option</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[
                      { id: 'carpool', name: 'Carpool', icon: '👥', rate: '₹6/km' },
                      { id: 'economy', name: 'Economy', icon: '🚗', rate: '₹9/km' },
                      { id: 'comfort', name: 'Comfort', icon: '✨', rate: '₹14/km' },
                      { id: 'premium', name: 'Premium', icon: '👑', rate: '₹22/km' }
                    ].map((v) => (
                      <button
                        key={v.id}
                        onClick={() => setSelectedVehicle(v.id)}
                        className={`p-4 rounded-2xl border text-left transition-all ${
                          selectedVehicle === v.id 
                            ? 'bg-blue-600/10 border-blue-500' 
                            : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        <span className="text-xl block mb-2">{v.icon}</span>
                        <p className="font-bold text-white text-xs">{v.name}</p>
                        <p className="text-[10px] text-slate-500 mt-0.5">{v.rate}</p>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Estimate Results */}
              {estimate ? (
                <div className="bg-slate-950/80 rounded-2xl p-6 border border-slate-800 space-y-4 mb-6 animate-fadeIn">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                    <div>
                      <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Distance</span>
                      <p className="text-lg font-black text-white">{estimate.distance} km</p>
                    </div>
                    <div>
                      <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Duration</span>
                      <p className="text-lg font-black text-white">{estimate.eta} min</p>
                    </div>
                    <div>
                      <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">CO₂ Avoided</span>
                      <p className="text-lg font-black text-emerald-400 flex items-center justify-center gap-1"><Leaf className="w-3.5 h-3.5" /> {estimate.co2Saved} kg</p>
                    </div>
                    <div>
                      <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Est. Cost</span>
                      <p className="text-xl font-black text-blue-400">₹{estimate.fare}</p>
                    </div>
                  </div>

                  <button 
                    onClick={handleEstimateBooking}
                    className="w-full py-4 bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-bold rounded-2xl shadow-lg hover:opacity-95 transition-all text-sm flex items-center justify-center gap-2 group"
                  >
                    Proceed to Book This Ride <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              ) : (
                <div className="bg-slate-950/30 border border-slate-800/50 rounded-2xl p-8 text-center text-slate-500 text-sm mb-6 flex flex-col items-center justify-center gap-2">
                  <HelpCircle className="w-8 h-8 text-slate-700" />
                  <p>Enter pickup & dropoff coordinates above to generate an estimation breakdown.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Driver Onboarding Section */}
      <section id="drivers" className="px-6 py-20 bg-slate-950/40 border-y border-white/5">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7">
            <div className="bg-slate-900/40 border border-slate-800 rounded-[2.5rem] p-8 shadow-2xl text-left space-y-6">
              <h3 className="text-xl font-bold text-white">Driver Earnings Estimator</h3>
              
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Weekly Drive Hours</span>
                    <span className="text-lg font-black text-blue-400">{hoursPerWeek} hrs</span>
                  </div>
                  <input 
                    type="range" 
                    min="5" 
                    max="60" 
                    value={hoursPerWeek}
                    onChange={(e) => setHoursPerWeek(parseInt(e.target.value))}
                    className="w-full h-2 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-blue-500"
                  />
                  <div className="flex justify-between text-[10px] text-slate-600 font-bold mt-1">
                    <span>5 hrs</span>
                    <span>30 hrs</span>
                    <span>60 hrs</span>
                  </div>
                </div>

                <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-6 grid sm:grid-cols-3 gap-6 text-center">
                  <div>
                    <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Gross Earnings</span>
                    <p className="text-lg font-black text-slate-400">₹{grossEarnings.toLocaleString()}</p>
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Expenses (Est.)</span>
                    <p className="text-lg font-black text-red-500/80">-22%</p>
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Your Net Earnings</span>
                    <p className="text-2xl font-black text-emerald-400">₹{netEarnings.toLocaleString()}</p>
                  </div>
                </div>

                <div className="bg-blue-500/5 border border-blue-500/10 rounded-2xl p-4 text-center">
                  <p className="text-xs text-slate-400">
                    Estimated monthly profit: <span className="font-black text-white">₹{monthlyEarnings.toLocaleString()}</span> driven on your own time.
                  </p>
                </div>

                <Link 
                  to="/register?role=driver"
                  className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl shadow-lg shadow-emerald-500/10 text-center block transition-all text-sm"
                >
                  Start Earning with GoRide
                </Link>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6 text-left">
            <p className="text-xs font-bold text-emerald-400 uppercase tracking-widest">Earn on Your Terms</p>
            <h2 className="text-3xl sm:text-4xl font-black text-white leading-tight">Drive & Earn Extra Capital Daily</h2>
            <p className="text-slate-400 text-sm leading-relaxed">
              Turn your vehicle into a profit center. Set your own hours, accept local carpool requests, and earn pocket income helping your local community commute.
            </p>

            <div className="space-y-4 pt-2 text-xs">
              <div className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400 font-bold shrink-0">✓</div>
                <p className="text-slate-300">Keep 85% of passenger fares with our lowest flat commission.</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400 font-bold shrink-0">✓</div>
                <p className="text-slate-300">Weekly payouts directly deposited to your verified banking portal.</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400 font-bold shrink-0">✓</div>
                <p className="text-slate-300">Flexible schedules — commute on your standard office path and get paid.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Carousel Section */}
      <section id="testimonials" className="px-6 py-20 max-w-7xl mx-auto text-left">
        <div className="text-center space-y-4 mb-16">
          <p className="text-xs font-bold text-blue-400 uppercase tracking-widest">Our Community</p>
          <h2 className="text-3xl sm:text-4xl font-black text-white">Commuter Commendations</h2>
          <p className="text-slate-400 max-w-md mx-auto text-sm">
            Read stories from members saving carbon emissions and lowering commuting costs daily.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Testimonial 1 */}
          <div className="bg-slate-900/30 border border-slate-800 p-6 rounded-3xl flex flex-col justify-between space-y-6">
            <p className="text-slate-300 text-xs leading-relaxed italic">
              "Booking a comfort ride through GoRide has saved me roughly ₹2,400 monthly on parking and fuel fees. The AI routes make sure I reach my Noida workspace on time."
            </p>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full border border-blue-500/20 overflow-hidden shrink-0">
                <img src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop" alt="Profile" className="w-full h-full object-cover" />
              </div>
              <div>
                <h4 className="font-bold text-white text-xs">Ananya Verma</h4>
                <div className="flex gap-0.5 text-yellow-500 mt-1">
                  {[...Array(5)].map((_, i) => <Star key={i} className="w-3 h-3 fill-yellow-500" />)}
                </div>
              </div>
            </div>
          </div>

          {/* Testimonial 2 */}
          <div className="bg-slate-900/30 border border-slate-800 p-6 rounded-3xl flex flex-col justify-between space-y-6">
            <p className="text-slate-300 text-xs leading-relaxed italic">
              "Commuting from Chennai Central to OMR used to cost a fortune. Sharing carpools with office workers via GoRide is extremely safe and keeps travel fares super cheap!"
            </p>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full border border-blue-500/20 overflow-hidden shrink-0">
                <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop" alt="Profile" className="w-full h-full object-cover" />
              </div>
              <div>
                <h4 className="font-bold text-white text-xs">Vikram Sen</h4>
                <div className="flex gap-0.5 text-yellow-500 mt-1">
                  {[...Array(5)].map((_, i) => <Star key={i} className="w-3 h-3 fill-yellow-500" />)}
                </div>
              </div>
            </div>
          </div>

          {/* Testimonial 3 */}
          <div className="bg-slate-900/30 border border-slate-800 p-6 rounded-3xl flex flex-col justify-between space-y-6">
            <p className="text-slate-300 text-xs leading-relaxed italic">
              "As a regular driver commuter, I publish my daily routes to Gurgaon. The earnings completely cover my car gas expenses, and I commute with great professionals."
            </p>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full border border-blue-500/20 overflow-hidden shrink-0">
                <img src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop" alt="Profile" className="w-full h-full object-cover" />
              </div>
              <div>
                <h4 className="font-bold text-white text-xs">Rajesh Kumar</h4>
                <div className="flex gap-0.5 text-yellow-500 mt-1">
                  {[...Array(5)].map((_, i) => <Star key={i} className="w-3 h-3 fill-yellow-500" />)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action Banner */}
      <section className="px-6 py-20 bg-gradient-to-r from-blue-600/10 to-indigo-600/10 border-t border-white/5 relative overflow-hidden">
        <div className="max-w-4xl mx-auto text-center space-y-8 relative z-10">
          <h2 className="text-4xl sm:text-5xl font-black text-white leading-tight">Ready to Transform Your Commute?</h2>
          <p className="text-slate-400 max-w-lg mx-auto text-sm leading-relaxed">
            Join thousands of smart urban passengers saving costs and greening the environment with RouteShare AI's intelligent route-sharing algorithms.
          </p>
          <div className="flex justify-center gap-4">
            <Link to="/register" className="px-8 py-4.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-lg shadow-blue-500/10 transition-all text-sm">
              Get Started Now
            </Link>
            <Link to="/login" className="px-8 py-4.5 rounded-2xl border border-slate-800 text-slate-300 font-bold hover:bg-slate-900 transition-all text-sm">
              Log In
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-12 px-6 bg-slate-950 text-slate-500 text-xs">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="bg-slate-900 border border-white/10 p-2 rounded-xl">
              <Compass className="w-5 h-5 text-blue-400" />
            </div>
            <span className="font-bold text-white">RouteShare AI Inc. © 2026</span>
          </div>
          
          <div className="flex gap-8 font-semibold">
            <span className="hover:text-slate-300 cursor-pointer">Terms & Conditions</span>
            <span className="hover:text-slate-300 cursor-pointer">Privacy Policy</span>
            <span className="hover:text-slate-300 cursor-pointer">Support</span>
          </div>
        </div>
      </footer>
      <FloatingChatBot />
    </div>
  );
};

export default LandingPage;
