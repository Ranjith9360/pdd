import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Phone, MessageCircle, MapPin, Clock, AlertCircle, CheckCircle, Navigation, Star } from 'lucide-react'
import { Layout, Button, GlassCard, Avatar, Modal } from '@/components/Common'
import { useRide } from '@/hooks/useAuth'
import toast from 'react-hot-toast'
import GoogleMapContainer from '@/components/GoogleMapContainer'
import SafetyCenter from '../../components/SafetyCenter'

// Replaced Leaflet Map rendering with GoogleMapContainer

const formatDuration = (minutes) => {
  if (minutes <= 0) return 'Arrived';
  if (minutes < 60) return `${minutes} mins`;
  const hrs = Math.floor(minutes / 60);
  const mins = Math.round(minutes % 60);
  return mins > 0 ? `${hrs}hrs ${mins} mins` : `${hrs}hrs`;
};

const LiveTracking = () => {
  const { rideId } = useParams()
  const navigate = useNavigate()
  const { currentRide, fetchRide, loading } = useRide()

  // Coordinate and Segment States
  const [pickupCoords, setPickupCoords] = useState([13.0827, 80.2707])
  const [dropoffCoords, setDropoffCoords] = useState([13.0475, 80.2824])
  const [driverPos, setDriverPos] = useState([13.0827, 80.2707])
  
  const [routePoints, setRoutePoints] = useState([])
  const [routeAddresses, setRouteAddresses] = useState([])
  const [currentSegment, setCurrentSegment] = useState(0)

  // Tracking Flow States
  const [eta, setEta] = useState('5 mins')
  const [status, setStatus] = useState('in-progress') 
  const [isRatingOpen, setIsRatingOpen] = useState(false)
  const [rating, setRating] = useState(5)
  const [review, setReview] = useState('')

  // Load coordinates and stops from the active ride
  useEffect(() => {
    if (currentRide) {
      const pLat = currentRide.pickup?.lat || 13.0827;
      const pLng = currentRide.pickup?.lng || 80.2707;
      const dLat = currentRide.dropoff?.lat || 13.0475;
      const dLng = currentRide.dropoff?.lng || 80.2824;

      setPickupCoords([pLat, pLng]);
      setDropoffCoords([dLat, dLng]);

      let points = [];
      if (currentRide.routeCoordinates && currentRide.routeCoordinates.length > 0) {
        points = currentRide.routeCoordinates.map(pt => [pt.lat, pt.lng]);
      } else {
        points = [[pLat, pLng]];
        if (currentRide.intermediateStops) {
          currentRide.intermediateStops.forEach(s => points.push([s.lat, s.lng]));
        }
        points.push([dLat, dLng]);
      }

      const addrs = [currentRide.pickup?.address || 'Origin'];
      if (currentRide.intermediateStops && currentRide.intermediateStops.length > 0) {
        currentRide.intermediateStops.forEach(s => addrs.push(s.address));
      }
      addrs.push(currentRide.dropoff?.address || 'Destination');

      setRoutePoints(points);
      setRouteAddresses(addrs);
      setDriverPos(points[0]);

      // Initialize ETA from total duration
      const totalDuration = currentRide.duration || Math.round((currentRide.distance || 12) * 1.5);
      setEta(formatDuration(totalDuration));
    }
  }, [currentRide])

  useEffect(() => {
    if (rideId) {
      fetchRide(rideId)
    }
  }, [rideId])

  // GPS Simulation engine: Animate driver marker along stops sequentially
  useEffect(() => {
    if (!currentRide || routePoints.length < 2 || status === 'completed') return;

    let step = 0;
    const interval = setInterval(() => {
      step += 1;
      if (step < routePoints.length) {
        setDriverPos(routePoints[step]);
        
        const remainingSteps = routePoints.length - 1 - step;
        if (remainingSteps <= 0) {
          setStatus('completed');
          setEta('Arrived');
          setIsRatingOpen(true);
          clearInterval(interval);
        } else {
          // Calculate remaining fraction of the journey
          const fraction = remainingSteps / (routePoints.length - 1);
          // Total duration from backend (defaults to distance * 1.5 if not set)
          const totalDuration = currentRide.duration || Math.round((currentRide.distance || 12) * 1.5);
          // Calculate realistic remaining time
          const remainingMinutes = Math.max(1, Math.round(totalDuration * fraction));
          setEta(formatDuration(remainingMinutes));
        }
      } else {
        setStatus('completed');
        setEta('Arrived');
        setIsRatingOpen(true);
        clearInterval(interval);
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [currentRide, routePoints, status]);

  const handleCancelRide = () => {
    if (window.confirm('Are you sure you want to cancel this ride request?')) {
      toast.success('Ride cancelled successfully')
      navigate('/app-home')
    }
  }

  const handleSubmitRating = () => {
    toast.success('Thank you for rating your GoRide commute!');
    setIsRatingOpen(false);
    navigate('/app-home');
  }

  if (loading) {
    return (
      <Layout>
        <div className="min-h-screen bg-[#070913] flex items-center justify-center">
          <div className="text-center space-y-4">
            <div className="w-10 h-10 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin mx-auto"></div>
            <p className="text-slate-400 text-sm">Loading live tracking details...</p>
          </div>
        </div>
      </Layout>
    )
  }

  const driverName = currentRide?.driverName || 'Rajesh Kumar';
  const driverPhoto = currentRide?.driverPhoto || 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100&h=100&fit=crop';
  const vehicleName = currentRide?.vehicle || 'Silver Hyundai Aura';
  const licensePlate = currentRide?.licensePlate || 'TN-07-BY-5678';
  const rideFare = currentRide?.fare || 120;

  return (
    <Layout role="passenger" showNav={false}>
      {/* Dark Leaflet Tiles style */}
      <style dangerouslySetInnerHTML={{__html: `
        .leaflet-container .leaflet-tile-container img {
          filter: invert(100%) hue-rotate(180deg) brightness(95%) contrast(90%) !important;
        }
        .leaflet-container {
          background: #070913 !important;
        }
      `}} />

      <div className="max-w-2xl mx-auto px-4 py-8 text-left space-y-6">
        
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-black text-white">Live Tracking</h1>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">ID: {rideId?.substring(0, 10)}</p>
          </div>
          <span className={`text-[10px] font-bold uppercase tracking-widest px-3.5 py-1 rounded-full ${
            status === 'completed' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-blue-500/20 text-blue-400'
          }`}>
            {status === 'completed' ? 'Trip Completed' : `Heading to: ${routeAddresses[currentSegment + 1] || 'Next Stop'}`}
          </span>
        </div>

        {/* Live GPS Map Container */}
        <div className="h-80 bg-slate-900 border border-white/5 rounded-[2rem] overflow-hidden shadow-2xl relative z-10">
          <GoogleMapContainer 
            pickup={{ lat: pickupCoords[0], lng: pickupCoords[1], address: currentRide?.pickup?.address }}
            dropoff={{ lat: dropoffCoords[0], lng: dropoffCoords[1], address: currentRide?.dropoff?.address }}
            stops={currentRide?.intermediateStops || []}
            routeCoordinates={currentRide?.routeCoordinates || routePoints.map(p => ({ lat: p[0], lng: p[1] }))}
            driverPos={status !== 'completed' ? { lat: driverPos[0], lng: driverPos[1] } : null}
            zoom={10}
            interactive={true}
          />
          
          <div className="absolute top-4 right-4 bg-slate-950/80 backdrop-blur-md px-3.5 py-2 rounded-xl border border-white/10 z-[1000] text-[10px] font-bold flex items-center gap-1.5 text-emerald-400">
             <div className="w-2 h-2 bg-emerald-500 rounded-full animate-ping"></div> GPS Tracking Active
          </div>
        </div>

        {/* Driver Profile Card */}
        <GlassCard className="bg-slate-900/35 border-slate-800/80 p-5">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <Avatar size="lg" name={driverName} src={driverPhoto} className="border border-white/10" />
              <div>
                <h3 className="text-lg font-bold text-white">{driverName}</h3>
                <p className="text-xs text-slate-400 mt-1">{vehicleName} • <span className="text-blue-400 font-mono font-bold">{licensePlate}</span></p>
              </div>
            </div>
            
            <div className="text-right">
              <div className="flex items-center justify-end gap-1 text-sm font-bold text-yellow-500">
                <Star className="w-4 h-4 fill-yellow-500 text-yellow-500" /> 4.8
              </div>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mt-1">Verified Captain</p>
            </div>
          </div>
        </GlassCard>

        {/* Safety & Verification Center */}
        {currentRide && (
          <SafetyCenter 
            rideId={rideId} 
            otpPin={currentRide.otpPin || '1234'} 
            driverPhone="9876543210" 
          />
        )}

        {/* Stats Panel */}
        <div className="grid grid-cols-3 gap-4">
          <GlassCard className="bg-slate-900/35 border-slate-800/80 p-4 text-center">
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">Live ETA</p>
            <p className="text-base font-black text-white">{eta}</p>
          </GlassCard>

          <GlassCard className="bg-slate-900/35 border-slate-800/80 p-4 text-center">
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">GPS Distance</p>
            <p className="text-base font-black text-white">{currentRide?.distance || 12} km</p>
          </GlassCard>

          <GlassCard className="bg-slate-900/35 border-slate-800/80 p-4 text-center">
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">Fare (Total)</p>
            <p className="text-base font-black text-blue-400">₹{rideFare}</p>
          </GlassCard>
        </div>

        {/* Route Addresses */}
        <GlassCard className="bg-slate-900/35 border-slate-800/80 p-5 space-y-4">
          <div className="flex gap-3">
            <div className="w-6 h-6 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400 font-bold text-xs">A</div>
            <div>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Origin</p>
              <p className="text-xs text-slate-200 font-semibold mt-0.5">{currentRide?.pickup?.address}</p>
            </div>
          </div>
          
          {(currentRide?.intermediateStops || []).map((stop, sidx) => (
            <div key={sidx} className="border-t border-slate-800/50 pt-3 flex gap-3">
              <div className="w-6 h-6 rounded-full bg-yellow-500/10 flex items-center justify-center text-yellow-400 font-bold text-xs">{sidx + 1}</div>
              <div>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Stop Point</p>
                <p className="text-xs text-slate-200 font-semibold mt-0.5">{stop.address}</p>
              </div>
            </div>
          ))}

          <div className="border-t border-slate-800 pt-3 flex gap-3">
            <div className="w-6 h-6 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-400 font-bold text-xs">B</div>
            <div>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Destination</p>
              <p className="text-xs text-slate-200 font-semibold mt-0.5">{currentRide?.dropoff?.address}</p>
            </div>
          </div>
        </GlassCard>

        {/* Interaction Action Buttons */}
        <div className="grid grid-cols-2 gap-3">
          <Button 
            variant="outline" 
            size="lg" 
            onClick={() => {
              const phone = currentRide?.driver?.user?.phone || '9876543210';
              window.location.href = `tel:${phone}`;
            }}
            className="w-full h-12 border-slate-800 hover:bg-slate-900 text-slate-300 font-bold rounded-2xl flex items-center justify-center gap-2"
          >
            <Phone size={18} /> Call Driver
          </Button>
          <Button 
            variant="primary" 
            size="lg" 
            onClick={() => navigate('/chat')}
            className="w-full h-12 bg-blue-600 hover:bg-blue-700 font-bold rounded-2xl flex items-center justify-center gap-2"
          >
            <MessageCircle size={18} /> Message Chat
          </Button>
        </div>

        {/* Cancel Action */}
        {status !== 'completed' && (
          <Button
            variant="danger"
            size="lg"
            onClick={handleCancelRide}
            className="w-full h-12 bg-red-600/10 border border-red-500/20 text-red-500 hover:bg-red-600 hover:text-white font-bold rounded-2xl"
          >
            Cancel Ride Request
          </Button>
        )}
      </div>

      {/* Rating & Review Modal on completion */}
      <Modal 
        isOpen={isRatingOpen}
        title="Commute Completed! 🎉"
        onClose={() => {
          setIsRatingOpen(false);
          navigate('/app-home');
        }}
        actions={[
          { label: 'Submit Rating', variant: 'primary', onClick: handleSubmitRating }
        ]}
      >
        <div className="text-center space-y-4 text-left">
          <p className="text-slate-400 text-sm">Please rate your ride experience with Captain Rajesh.</p>
          
          <div className="flex justify-center gap-2 py-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button 
                key={star} 
                type="button" 
                onClick={() => setRating(star)}
                className="transition-transform active:scale-90"
              >
                <Star className={`w-8 h-8 ${star <= rating ? 'fill-yellow-500 text-yellow-500' : 'text-slate-600'}`} />
              </button>
            ))}
          </div>

          <textarea
            placeholder="Add comments or review details..."
            value={review}
            onChange={(e) => setReview(e.target.value)}
            rows={3}
            className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:ring-1 focus:ring-blue-500 text-xs"
          />
        </div>
      </Modal>
    </Layout>
  )
}

export default LiveTracking
