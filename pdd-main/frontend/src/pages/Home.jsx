import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Car, MapPin, Zap, Users, Search, Bell, Menu, Navigation, Star, ArrowRight, ShieldCheck } from 'lucide-react';
import BottomNav from '../components/BottomNav';

const Home = () => {
  const navigate = useNavigate();
  const [activeMode, setActiveMode] = useState('share'); // default to 'share' for RouteShare AI carpooling

  const nearbyDrivers = [
    { id: 1, name: 'John D.', rating: 4.9, distance: '0.3 km', eta: '2 min', img: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=100&h=100&fit=crop' },
    { id: 2, name: 'Sarah M.', rating: 4.8, distance: '0.5 km', eta: '3 min', img: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop' },
    { id: 3, name: 'Mike R.', rating: 5.0, distance: '0.8 km', eta: '5 min', img: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop' }
  ];

  return (
    <div className="min-h-screen bg-[#0f111a] pb-32">
      {/* Header */}
      <header className="px-6 py-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-xl shadow-lg shadow-blue-500/20">
            <Navigation className="w-6 h-6 text-white" />
          </div>
          <div>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Current Location</p>
            <h1 className="text-sm font-bold text-white flex items-center gap-1">
              Chennai, TN <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
            </h1>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button className="relative p-2 bg-slate-900 border border-slate-800 rounded-full">
            <Bell className="w-5 h-5 text-slate-400" />
            <span className="absolute top-2 right-2 w-2 h-2 bg-blue-500 rounded-full border-2 border-slate-900"></span>
          </button>
          <div className="w-10 h-10 rounded-full border-2 border-blue-500 overflow-hidden shadow-lg shadow-blue-500/10">
            <img src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop" alt="Profile" />
          </div>
        </div>
      </header>

      {/* AI Suggestion Banner */}
      <section className="px-6 mb-8">
        <div className="bg-gradient-to-r from-blue-600/20 to-indigo-600/20 border border-blue-500/30 rounded-3xl p-6 relative overflow-hidden group hover:from-blue-600/30 hover:to-indigo-600/30 transition-all duration-500">
          <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform duration-500">
            <Zap className="w-24 h-24 text-blue-500" />
          </div>
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-blue-500 p-1.5 rounded-lg">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <span className="text-xs font-bold text-blue-400 uppercase tracking-widest">AI Route Suggestion</span>
          </div>
          <h2 className="text-xl font-bold text-white mb-2 max-w-[200px]">Save 15 min - Avoid heavy traffic</h2>
          <button className="flex items-center gap-2 text-sm font-bold text-blue-400 group-hover:translate-x-1 transition-transform">
            View Smart Routes <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Mode Selector */}
      <section className="px-6 mb-8">
        <div className="flex gap-4 p-1 bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-3xl">
          <button 
            onClick={() => setActiveMode('book')}
            className={`flex-1 flex items-center justify-center gap-3 py-6 rounded-2xl transition-all duration-300 ${
              activeMode === 'book' 
                ? 'bg-blue-600 text-white shadow-xl shadow-blue-500/20 scale-[1.02]' 
                : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <Car className={`w-6 h-6 ${activeMode === 'book' ? 'animate-bounce' : ''}`} />
            <span className="font-bold">Book Ride</span>
          </button>
          <button 
            onClick={() => setActiveMode('share')}
            className={`flex-1 flex items-center justify-center gap-3 py-6 rounded-2xl transition-all duration-300 ${
              activeMode === 'share' 
                ? 'bg-blue-600 text-white shadow-xl shadow-blue-500/20 scale-[1.02]' 
                : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <Users className={`w-6 h-6 ${activeMode === 'share' ? 'animate-bounce' : ''}`} />
            <span className="font-bold">Share Ride</span>
          </button>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            onClick={() => navigate(activeMode === 'book' ? '/dashboard' : '/carpool')}
            className="w-full py-4 rounded-3xl bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-bold shadow-xl hover:opacity-95 transition-opacity"
          >
            {activeMode === 'book' ? 'Start Booking' : 'Find a Carpool'}
          </button>
          <Link
            to="/ride-history"
            className="w-full py-4 rounded-3xl border border-slate-700 text-slate-200 font-bold text-center hover:border-blue-500 transition-colors"
          >
            View Ride History
          </Link>
        </div>
      </section>

      {/* Nearby Drivers Section */}
      <section className="px-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-white">Nearby Drivers</h3>
          <span className="text-xs font-bold text-blue-400 bg-blue-400/10 px-3 py-1 rounded-full">3 available</span>
        </div>
        
        <div className="space-y-4">
          {nearbyDrivers.map((driver) => (
            <div key={driver.id} className="card-premium flex items-center justify-between group">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <img src={driver.img} className="w-12 h-12 rounded-2xl object-cover border border-slate-700" alt={driver.name} />
                  <div className="absolute -bottom-1 -right-1 bg-green-500 w-4 h-4 rounded-full border-2 border-slate-900"></div>
                </div>
                <div>
                  <h4 className="font-bold text-white group-hover:text-blue-400 transition-colors">{driver.name}</h4>
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <span className="flex items-center gap-0.5 text-yellow-500">
                      <Star className="w-3 h-3 fill-yellow-500" /> {driver.rating}
                    </span>
                    <span>•</span>
                    <span>{driver.distance}</span>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-green-400">{driver.eta}</p>
                <button className="text-[10px] text-slate-500 font-bold uppercase tracking-tighter hover:text-blue-400 transition-colors">View Profile</button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Safety Banner */}
      <section className="px-6 mt-8">
        <div className="bg-slate-900/40 border border-slate-800 p-4 rounded-2xl flex items-center gap-4">
          <div className="bg-green-500/20 p-2 rounded-xl">
            <ShieldCheck className="w-6 h-6 text-green-400" />
          </div>
          <div>
            <p className="text-sm font-bold text-white">Verified Drivers Only</p>
            <p className="text-xs text-slate-500">All drivers undergo background checks.</p>
          </div>
        </div>
      </section>

      <BottomNav />
    </div>
  );
};

export default Home;
