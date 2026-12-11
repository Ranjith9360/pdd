import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Layouts and Pages
import LandingPage from './pages/LandingPage';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import PassengerDashboard from './pages/PassengerDashboard';
import DriverDashboard from './pages/DriverDashboard';
import Profile from './pages/Profile';
import RideBooking from './pages/passenger/RideBooking';
import CarpoolMatch from './pages/passenger/CarpoolMatch';
import LiveTracking from './pages/passenger/LiveTracking';
import BookingConfirmation from './pages/BookingConfirmation';
import RideHistory from './pages/RideHistory';
import NotFound from './pages/NotFound';
import Wallet from './pages/Wallet';
import Chat from './pages/Chat';

function App() {
  return (
    <Router basename={import.meta.env.BASE_URL}>
      <Toaster position="top-center" />
      <div className="min-h-screen font-sans text-slate-100 selection:bg-blue-500/30">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/app-home" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<PassengerDashboard />} />
          <Route path="/dashboard/passenger" element={<PassengerDashboard />} />
          <Route path="/dashboard/driver" element={<DriverDashboard />} />
          <Route path="/ride-booking" element={<RideBooking />} />
          <Route path="/booking-confirmation" element={<BookingConfirmation />} />
          <Route path="/carpool" element={<CarpoolMatch />} />
          <Route path="/ride-history" element={<RideHistory />} />
          <Route path="/live-tracking/:rideId" element={<LiveTracking />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/wallet" element={<Wallet />} />
          <Route path="/chat" element={<Chat />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
