import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Car, Mail, Lock, User, Phone, ArrowRight, ShieldCheck, KeyRound } from 'lucide-react';
import toast from 'react-hot-toast';
import API from '../utils/api';

const Register = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const defaultRole = searchParams.get('role') === 'driver' ? 'driver' : 'passenger';
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    role: defaultRole
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.phone.trim() || !formData.password.trim()) {
      return toast.error('Please fill in all registration fields');
    }

    setIsLoading(true);
    try {
      const { data } = await API.post('/auth/register', formData);
      localStorage.setItem('user', JSON.stringify(data));
      localStorage.setItem('authToken', data.token);
      toast.success('Account created successfully!');
      navigate(data.role === 'driver' ? '/dashboard/driver' : '/dashboard/passenger');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed. Please try again.');
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-auth-gradient flex items-center justify-center px-4 py-12">
      <div className="relative w-full max-w-md">
        {/* Glow Effects */}
        <div className="absolute -left-16 top-8 h-48 w-48 rounded-full bg-blue-500/10 blur-3xl" />
        <div className="absolute -right-12 bottom-0 h-40 w-40 rounded-full bg-indigo-500/20 blur-3xl" />

        <div className="relative bg-slate-950/85 border border-white/10 shadow-2xl shadow-slate-950/40 backdrop-blur-3xl rounded-[2.5rem] overflow-hidden">
          <div className="px-8 py-10 sm:px-10 sm:py-12">
            
            <div className="text-center mb-8">
              <Link to="/" className="inline-flex items-center gap-2 mb-4">
                <Car className="w-8 h-8 text-blue-500" />
                <span className="text-2xl font-black text-white tracking-tight">Go<span className="text-blue-500">Ride</span></span>
              </Link>
              <h1 className="text-3xl font-extrabold text-white tracking-tight">
                Create account
              </h1>
              <p className="mt-2 text-slate-400 text-sm">
                Join the smart ride-sharing revolution
              </p>
            </div>

              <div className="flex p-1 bg-slate-900 border border-slate-800 rounded-2xl mb-6">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, role: 'passenger' })}
                  className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
                    formData.role === 'passenger' ? 'bg-slate-800 text-white shadow' : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  Passenger
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, role: 'driver' })}
                  className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
                    formData.role === 'driver' ? 'bg-slate-800 text-white shadow' : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  Driver
                </button>
              </div>

            <form onSubmit={handleRegister} className="space-y-4 text-left">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Full Name</label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
                      <input
                        type="text"
                        required
                        className="input-premium w-full pl-12 pr-4 h-12 text-sm text-white"
                        placeholder="John Doe"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
                      <input
                        type="email"
                        required
                        className="input-premium w-full pl-12 pr-4 h-12 text-sm text-white"
                        placeholder="student@srmist.edu.in"
                        value={formData.email}
                        onChange={(e) => {
                          const val = e.target.value;
                          const domain = val.split('@')[1]?.toLowerCase() || '';
                          const allowedSuffixes = ['.edu', '.edu.in', 'srmist.edu.in', 'vit.ac.in', 'mit.edu', 'vit.edu', 'iit.ac.in'];
                          const isVerified = allowedSuffixes.some(suffix => domain.endsWith(suffix));
                          let collegeName = formData.college || '';
                          if (isVerified) {
                            const parts = domain.split('.');
                            if (parts[0] === 'www') parts.shift();
                            collegeName = parts[0].toUpperCase();
                          }
                          setFormData({ ...formData, email: val, college: collegeName });
                        }}
                      />
                    </div>
                    {formData.email && ['.edu', '.edu.in', 'srmist.edu.in', 'vit.ac.in', 'mit.edu', 'vit.edu', 'iit.ac.in'].some(suffix => (formData.email.split('@')[1]?.toLowerCase() || '').endsWith(suffix)) && (
                      <div className="mt-2 p-2.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center justify-between">
                        <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                          <ShieldCheck className="w-3.5 h-3.5 animate-pulse" /> Verified Campus Access Granted
                        </span>
                        <span className="text-[10px] text-slate-400 font-extrabold uppercase">
                          {formData.college || 'College'}
                        </span>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Phone Number</label>
                    <div className="relative">
                      <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
                      <input
                        type="tel"
                        required
                        className="input-premium w-full pl-12 pr-4 h-12 text-sm text-white"
                        placeholder="6476667798"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Password</label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
                      <input
                        type="password"
                        required
                        className="input-premium w-full pl-12 pr-4 h-12 text-sm text-white"
                        placeholder="••••••••"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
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
                    Create Account
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-8 text-center text-slate-500 text-xs">
              Already have an account?{' '}
              <Link to="/login" className="text-blue-400 hover:text-blue-300 font-bold">
                Log in
              </Link>
            </div>

            <p className="mt-6 text-center text-[10px] text-slate-600 leading-normal">
              By register, you agree to our <span className="text-slate-500 underline cursor-pointer">Terms of Service</span> & <span className="text-slate-500 underline cursor-pointer">Privacy Policy</span>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
