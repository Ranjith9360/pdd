import { useState, useEffect } from 'react';
import { 
  DollarSign, Car, Star, Clock, 
  ArrowUpRight, ArrowLeft, 
  Check, X, Navigation, 
  TrendingUp, User, Key, CheckCircle2, ShieldAlert
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import API from '../utils/api';
import BottomNav from '../components/BottomNav';
import DriverAnalytics from '../components/DriverAnalytics';

const DriverDashboard = () => {
  const navigate = useNavigate();
  const [isOnline, setIsOnline] = useState(true);
  const [rideRequests, setRideRequests] = useState([]);
  const [activeRides, setActiveRides] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [pinInputs, setPinInputs] = useState({}); // rideId -> pinCode
  const [isLoading, setIsLoading] = useState(true);

  const fetchDriverData = async () => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user?._id) return;
    try {
      setIsLoading(true);
      
      // 1. Fetch requests
      const reqRes = await API.get('/rides?status=requested');
      setRideRequests(reqRes.data);

      // 2. Fetch analytics
      const analyticsRes = await API.get(`/users/${user._id}/driver/analytics`);
      setAnalytics(analyticsRes.data);

      // 3. Fetch active rides
      const ridesRes = await API.get(`/rides`);
      const active = ridesRes.data.filter(r => 
        (r.status === 'accepted' || r.status === 'in-progress') &&
        (r.driver === user._id || r.driver?._id === user._id || r.driverName === user.name || (r.driver?.user?._id === user._id))
      );
      setActiveRides(active);
    } catch (error) {
      console.error('Failed to load driver data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOnline) {
      fetchDriverData();
    } else {
      setRideRequests([]);
      setActiveRides([]);
    }
  }, [isOnline]);

  const handleAccept = async (id) => {
    try {
      const user = JSON.parse(localStorage.getItem('user'));
      await API.patch(`/rides/${id}/status`, { status: 'accepted', driverId: user?._id });
      toast.success('Ride accepted! Verify passenger PIN when you arrive.');
      fetchDriverData();
    } catch (error) {
      toast.error('Failed to accept ride');
    }
  };

  const handleVerifyPIN = async (rideId) => {
    const pin = pinInputs[rideId];
    if (!pin || pin.length !== 4) {
      return toast.error('Please enter a 4-digit PIN');
    }
    try {
      await API.post(`/rides/${rideId}/verify-pin`, { pin });
      toast.success('PIN verified! Journey started.');
      setPinInputs(prev => ({ ...prev, [rideId]: '' }));
      fetchDriverData();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Incorrect PIN. Try again.');
    }
  };

  const handleCompleteRide = async (rideId) => {
    try {
      await API.patch(`/rides/${rideId}/status`, { status: 'completed' });
      toast.success('Commute completed! Fare split transferred and CO2 saved recorded.');
      fetchDriverData();
    } catch (e) {
      toast.error('Failed to complete ride');
    }
  };

  return (
    <div className="min-h-screen bg-[#0f111a] text-slate-100 pb-32">
      {/* Top Header */}
      <header className="px-6 py-8 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/')} className="p-3 bg-slate-900 border border-slate-800 rounded-2xl">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-xl font-black text-white">Driver Mode</h1>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Manage your rides</p>
          </div>
        </div>
        
        <button 
          onClick={() => setIsOnline(!isOnline)}
          className={`flex items-center gap-2 px-6 py-3 rounded-full font-bold transition-all duration-500 ${
            isOnline 
              ? 'bg-green-500 text-white shadow-xl shadow-green-500/20 ring-4 ring-green-500/10' 
              : 'bg-slate-800 text-slate-400'
          }`}
        >
          <div className={`w-2 h-2 rounded-full ${isOnline ? 'bg-white animate-pulse' : 'bg-slate-500'}`}></div>
          {isOnline ? 'Online' : 'Offline'}
        </button>
      </header>

      {/* Publish Ride Quick Action */}
      <section className="px-6 mb-8">
        <button 
          onClick={() => navigate('/carpool?mode=offer')}
          className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 p-6 rounded-[2rem] flex items-center justify-between group shadow-xl shadow-blue-500/20 overflow-hidden relative"
        >
          <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-125 transition-transform duration-500">
             <Navigation className="w-20 h-20 text-white" />
          </div>
          <div className="text-left relative z-10">
            <h3 className="text-lg font-black text-white mb-1">Publish a Journey</h3>
            <p className="text-xs text-blue-100 font-bold opacity-80">Share your long-distance trip</p>
          </div>
          <div className="bg-white/20 p-3 rounded-2xl backdrop-blur-md relative z-10 group-hover:bg-white/30 transition-colors">
            <ArrowUpRight className="w-6 h-6 text-white" />
          </div>
        </button>
      </section>

      {/* Analytics Dashboard */}
      {isOnline && (
        <section className="px-6 mb-8 space-y-4">
          <DriverAnalytics analytics={analytics} />
        </section>
      )}

      {/* Active Commutes */}
      {isOnline && activeRides.length > 0 && (
        <section className="px-6 mb-8">
          <h3 className="text-lg font-bold text-white mb-4">Active Journeys</h3>
          <div className="space-y-4">
            {activeRides.map((ride) => {
              const isPendingStart = ride.status === 'accepted';
              return (
                <div key={ride._id || ride.id} className="relative card-premium p-6 border border-blue-500/30 bg-slate-950/90 shadow-lg rounded-[2rem] space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center border border-blue-500/20 text-blue-400">
                        <User size={18} />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-white">{ride.passengerName || ride.passenger?.name || 'Commuter'}</h4>
                        <span className="text-[10px] uppercase font-extrabold text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-full border border-blue-500/20">
                          {ride.status}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-black text-white">₹{ride.fare}</p>
                      <p className="text-[10px] text-slate-500 font-bold uppercase">{ride.distance || '3.5'} km</p>
                    </div>
                  </div>

                  <div className="space-y-2 border-t border-slate-900 pt-3 text-xs text-slate-300">
                    <p className="flex items-center gap-2"><span className="w-1.5 h-1.5 bg-blue-500 rounded-full"></span> <strong>Pickup:</strong> {ride.pickup?.address}</p>
                    <p className="flex items-center gap-2"><span className="w-1.5 h-1.5 bg-indigo-500 rounded-full"></span> <strong>Dropoff:</strong> {ride.dropoff?.address}</p>
                  </div>

                  {isPendingStart ? (
                    <div className="p-3 bg-blue-500/5 border border-blue-500/20 rounded-2xl flex flex-col sm:flex-row items-center gap-3 pt-3">
                      <div className="flex-1 flex items-center gap-2 w-full">
                        <Key className="w-4 h-4 text-blue-400 shrink-0" />
                        <input
                          type="text"
                          maxLength={4}
                          placeholder="Enter 4-digit Passenger PIN"
                          value={pinInputs[ride._id || ride.id] || ''}
                          onChange={(e) => setPinInputs({ ...pinInputs, [ride._id || ride.id]: e.target.value })}
                          className="w-full bg-slate-900 border border-slate-800 focus:border-blue-500 text-white font-bold text-center py-2 rounded-xl text-sm outline-none placeholder-slate-650"
                        />
                      </div>
                      <button
                        onClick={() => handleVerifyPIN(ride._id || ride.id)}
                        className="w-full sm:w-auto bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-all active:scale-95 whitespace-nowrap"
                      >
                        Verify & Start
                      </button>
                    </div>
                  ) : (
                    <div className="pt-2 flex gap-3">
                      <button
                        onClick={() => handleCompleteRide(ride._id || ride.id)}
                        className="w-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold py-3.5 rounded-xl transition-all active:scale-95 flex items-center justify-center gap-1.5"
                      >
                        <Check className="w-4 h-4" /> End & Complete Ride
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Ride Requests */}
      <section className="px-6 mb-12">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-white">Ride Requests</h3>
          <span className="text-xs font-bold text-blue-400 bg-blue-400/10 px-3 py-1 rounded-full">{rideRequests.length} pending</span>
        </div>

        <div className="space-y-6">
          {rideRequests.map((req) => (
            <div key={req.id} className="relative group">
              {/* Card Decoration */}
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-[2.5rem] blur-xl"></div>
              
              <div className="relative card-premium p-6 overflow-hidden">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-slate-800 flex items-center justify-center border-2 border-slate-800">
                       <User className="w-8 h-8 text-slate-500" />
                    </div>
                    <div>
                      <h4 className="text-lg font-bold text-white">{req.passenger?.name || 'Guest'}</h4>
                      <div className="flex items-center gap-2">
                        <span className="flex items-center gap-1 text-xs text-yellow-500 font-bold">
                          <Star className="w-3 h-3 fill-yellow-500" /> {req.passenger?.stats?.rating || '5.0'}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-black text-white">${req.fare}</p>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{req.distance || '0'} km</p>
                  </div>
                </div>

                <div className="space-y-4 mb-8 relative">
                   <div className="absolute left-[13px] top-6 bottom-6 w-0.5 bg-slate-800"></div>
                   
                   <div className="flex items-center gap-4 relative z-10">
                      <div className="w-7 h-7 rounded-full bg-blue-500/20 border border-blue-500 flex items-center justify-center">
                         <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                      </div>
                      <div className="flex-1">
                         <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Pickup</p>
                         <p className="text-sm font-bold text-slate-200">{req.pickup?.address}</p>
                      </div>
                   </div>

                   <div className="flex items-center gap-4 relative z-10">
                      <div className="w-7 h-7 rounded-full bg-indigo-500/20 border border-indigo-500 flex items-center justify-center">
                         <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full"></div>
                      </div>
                      <div className="flex-1">
                         <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Drop-off</p>
                         <p className="text-sm font-bold text-slate-200">{req.dropoff?.address}</p>
                      </div>
                   </div>
                </div>

                <div className="bg-slate-800/40 -mx-6 px-6 py-4 mb-6 flex items-center gap-2">
                   <Clock className="w-4 h-4 text-blue-500" />
                   <p className="text-xs font-bold text-blue-400">{req.time}</p>
                </div>

                <div className="flex gap-4">
                  <button className="flex-1 btn-secondary h-14 border-slate-800 hover:bg-red-500/10 hover:border-red-500/20 hover:text-red-500 group">
                    <X className="w-5 h-5 transition-transform group-hover:scale-125" /> Decline
                  </button>
                  <button 
                    onClick={() => handleAccept(req._id)}
                    className="flex-1 btn-primary h-14 group"
                  >
                    <Check className="w-5 h-5 transition-transform group-hover:scale-125" /> Accept
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <BottomNav />
    </div>
  );
};

export default DriverDashboard;
