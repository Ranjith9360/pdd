import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Phone, Mail, Globe, ArrowRight, Lock, KeyRound } from 'lucide-react';
import toast from 'react-hot-toast';
import API from '../utils/api';

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Redirect state from booking page if they were redirected
  const redirectPath = location.state?.redirect || null;
  const bookingData = location.state?.bookingData || null;

  const [isLoading, setIsLoading] = useState(false);

  const [formData, setFormData] = useState({ 
    email: '', 
    password: ''
  });

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!formData.email.trim() || !formData.password.trim()) {
      return toast.error('Please enter email and password');
    }

    setIsLoading(true);
    try {
      const { data } = await API.post('/auth/login', { 
        email: formData.email, 
        password: formData.password 
      });

      localStorage.setItem('user', JSON.stringify(data));
      localStorage.setItem('authToken', data.token);
      toast.success('Logged in successfully!');
      
      // Redirect back to booking with details prefilled if they came from estimator
      if (redirectPath && bookingData) {
        navigate(redirectPath, { state: bookingData });
      } else {
        navigate(data.role === 'driver' ? '/dashboard/driver' : '/dashboard/passenger');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Invalid email or password.');
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-auth-gradient flex items-center justify-center px-4 py-10">
      <div className="relative w-full max-w-md">
        {/* Glow Blurs */}
        <div className="absolute -left-16 top-8 h-48 w-48 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -right-12 bottom-0 h-40 w-40 rounded-full bg-sky-500/20 blur-3xl" />

        <div className="relative bg-slate-950/85 border border-white/10 shadow-2xl shadow-slate-950/40 backdrop-blur-3xl rounded-[2.5rem] overflow-hidden">
          <div className="px-8 py-10 sm:px-10 sm:py-12">
            
            <div className="text-center mb-8">
              <p className="text-xs uppercase tracking-[0.35em] text-slate-500 mb-2">Welcome to</p>
              <h1 className="text-4xl font-black text-white tracking-tight">Go<span className="text-blue-500">Ride</span></h1>
              <p className="mt-2 text-slate-400 text-sm">
                Log in to your smart carpooling account
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4 text-left">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
                  <input
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="you@example.com"
                    className="input-premium w-full pl-12 pr-4 h-12 text-sm text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
                  <input
                    type="password"
                    name="password"
                    required
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="Password"
                    className="input-premium w-full pl-12 pr-4 h-12 text-sm text-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full btn-primary h-14 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 mt-6 bg-gradient-to-r from-blue-500 to-indigo-600 shadow-xl shadow-blue-500/20"
              >
                {isLoading ? (
                  <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    Sign In
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-8 text-center text-slate-500 text-xs">
              Don't have an account?{' '}
              <Link to="/register" className="text-blue-400 hover:text-blue-300 font-bold">
                Sign up
              </Link>
            </div>

            <p className="mt-6 text-center text-[10px] text-slate-600 leading-normal">
              By logging in, you agree to our <span className="text-slate-500 underline cursor-pointer">Terms</span> & <span className="text-slate-500 underline cursor-pointer">Privacy Policy</span>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
