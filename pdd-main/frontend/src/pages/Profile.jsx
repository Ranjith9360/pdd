import React, { useState, useEffect, useRef } from 'react'
import { Layout, Button, GlassCard, Avatar, Badge } from '@/components/Common'
import { User, Mail, Phone, MapPin, Shield, Settings, HelpCircle, LogOut, Camera, X, Check, Globe, Bell, Volume2, Leaf, Wallet as WalletIcon, ShieldCheck } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import API from '../utils/api'
import CO2Dashboard from '../components/CO2Dashboard'

/**
 * Profile Page
 * User profile information, settings preferences, and help desk support
 */
const Profile = () => {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  
  const fileInputRef = useRef(null)

  // Profile data state
  const [profileData, setProfileData] = useState({
    name: user?.name || 'Commuter',
    email: user?.email || 'N/A',
    phone: user?.phone || 'N/A',
    address: 'Sector 5, Noida - 201301',
    avatar: user?.avatar || '',
    college: user?.college || '',
    isAcademicVerified: user?.isAcademicVerified || false,
    wallet: user?.wallet || { balance: 500, transactions: [] },
    sustainability: user?.sustainability || { co2SavedKg: 0, ecoPoints: 0 }
  })

  // Modal Control States
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const [isHelpOpen, setIsHelpOpen] = useState(false)
  const [isUploading, setIsUploading] = useState(false)

  // Form Fields States
  const [editForm, setEditForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: ''
  })

  // Settings preferences states
  const [settings, setSettings] = useState({
    locationSharing: true,
    pushNotifications: true,
    audioGuiding: false,
    lowCarbonMode: true
  })

  // Help support ticket state
  const [supportMessage, setSupportMessage] = useState('')

  // Load latest details from backend on mount
  useEffect(() => {
    const fetchUserProfile = async () => {
      if (user?._id) {
        try {
          const { data } = await API.get(`/users/${user._id}`);
          const loadedData = {
            name: data.name || user?.name || 'Commuter',
            email: data.email || user?.email || 'N/A',
            phone: data.phone || user?.phone || 'N/A',
            address: data.address || 'Sector 5, Noida - 201301',
            avatar: data.avatar || user?.avatar || '',
            college: data.college || user?.college || '',
            isAcademicVerified: data.isAcademicVerified !== undefined ? data.isAcademicVerified : (user?.isAcademicVerified || false),
            wallet: data.wallet || user?.wallet || { balance: 500, transactions: [] },
            sustainability: data.sustainability || user?.sustainability || { co2SavedKg: 0, ecoPoints: 0 }
          };
          setProfileData(loadedData);
          setEditForm({
            name: loadedData.name,
            email: loadedData.email,
            phone: loadedData.phone,
            address: loadedData.address
          });
        } catch (error) {
          console.error('Failed to fetch user profile details:', error);
        }
      }
    };
    fetchUserProfile();
  }, [user]);

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  // Trigger hidden file picker
  const handleAvatarClick = () => {
    fileInputRef.current.click()
  }

  // Convert uploaded image file to Base64 string and PUT to backend
  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      return toast.error('Image size must be smaller than 2MB');
    }

    const reader = new FileReader();
    reader.onloadstart = () => setIsUploading(true);
    reader.onerror = () => {
      setIsUploading(false);
      toast.error('Failed to read image file');
    };
    
    reader.onloadend = async () => {
      const base64String = reader.result;
      try {
        await API.put(`/users/${user._id}`, { avatar: base64String });
        
        // Update local states
        setProfileData(prev => ({ ...prev, avatar: base64String }));
        
        // Update user storage
        const savedUser = JSON.parse(localStorage.getItem('user'));
        localStorage.setItem('user', JSON.stringify({ ...savedUser, avatar: base64String }));
        
        toast.success('Avatar updated successfully!');
      } catch (err) {
        toast.error('Failed to upload image. Please try again.');
        console.error(err);
      } finally {
        setIsUploading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  // Open & Pre-populate edit details form modal
  const handleOpenEdit = () => {
    setEditForm({
      name: profileData.name,
      email: profileData.email,
      phone: profileData.phone,
      address: profileData.address
    });
    setIsEditOpen(true);
  };

  // Submit profile updates to backend
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!editForm.name.trim() || !editForm.email.trim() || !editForm.phone.trim()) {
      return toast.error('Name, Email, and Phone number are required');
    }

    try {
      setIsUploading(true);
      const { data } = await API.put(`/users/${user._id}`, editForm);
      
      // Update local states
      const updatedData = {
        name: data.name || editForm.name,
        email: data.email || editForm.email,
        phone: data.phone || editForm.phone,
        address: data.address || editForm.address,
        avatar: data.avatar || profileData.avatar
      };
      setProfileData(updatedData);
      
      // Update user storage
      const savedUser = JSON.parse(localStorage.getItem('user'));
      localStorage.setItem('user', JSON.stringify({ 
        ...savedUser, 
        name: updatedData.name, 
        email: updatedData.email, 
        phone: updatedData.phone 
      }));
      
      setIsEditOpen(false);
      toast.success('Profile details updated successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save changes');
    } finally {
      setIsUploading(false);
    }
  };

  // Save Settings toggles
  const handleSaveSettings = () => {
    toast.success('Preferences updated successfully!');
    setIsSettingsOpen(false);
  };

  // Submit Support Ticket
  const handleSubmitTicket = (e) => {
    e.preventDefault();
    if (!supportMessage.trim()) return toast.error('Please write a message first');
    
    toast.success('Support ticket submitted successfully! Help desk will email you shortly.');
    setSupportMessage('');
    setIsHelpOpen(false);
  };

  return (
    <Layout role="passenger">
      <div className="max-w-2xl mx-auto text-left space-y-6">
        
        {/* Hidden File Input for Avatar */}
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleAvatarChange} 
          accept="image/*" 
          className="hidden" 
        />

        {/* Title */}
        <div>
          <h1 className="text-3xl font-extrabold text-white">Profile</h1>
          <p className="text-sm text-slate-400 font-bold uppercase tracking-widest mt-1">Manage your account coordinates</p>
        </div>

        {/* User Info Card */}
        <GlassCard className="text-center bg-slate-900/35 border-slate-800/80 p-6 relative overflow-hidden">
          <div 
            onClick={handleAvatarClick}
            className="relative mx-auto mb-4 w-24 h-24 rounded-full border-2 border-blue-500/30 p-1 cursor-pointer group shadow-xl hover:border-blue-500 transition-all"
          >
            {isUploading ? (
              <div className="absolute inset-0 bg-slate-950/70 rounded-full flex items-center justify-center z-20">
                <div className="w-6 h-6 border-2 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
              </div>
            ) : null}
            <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 rounded-full flex items-center justify-center transition-opacity z-10 text-white">
              <Camera className="w-5 h-5" />
            </div>
            
            {profileData.avatar ? (
              <img 
                src={profileData.avatar} 
                alt="Avatar" 
                className="w-full h-full rounded-full object-cover" 
              />
            ) : (
              <Avatar name={profileData.name} size="xl" className="w-full h-full rounded-full object-cover" />
            )}
          </div>
          <h2 className="text-2xl font-black text-white flex items-center justify-center gap-1.5">
            {profileData.name}
            {profileData.isAcademicVerified && (
              <ShieldCheck className="w-5 h-5 text-emerald-400 fill-emerald-500/10" title={`Verified Student at ${profileData.college}`} />
            )}
          </h2>
          
          <div className="flex items-center justify-center gap-2 mt-2.5">
            <Badge variant="primary" className="bg-blue-500/10 text-blue-400 font-bold border border-blue-500/20 px-3 py-1 rounded-full text-xs">
              ⭐ 4.8 Rider Rating
            </Badge>
            {profileData.isAcademicVerified && (
              <Badge variant="primary" className="bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/20 px-3 py-1 rounded-full text-xs uppercase">
                🎓 {profileData.college || 'CAMPUS'} Verified
              </Badge>
            )}
          </div>

          <div className="grid grid-cols-3 gap-4 mt-8 pt-6 border-t border-slate-850 text-center">
            <div>
              <p className="text-2xl font-black text-white">
                {profileData.sustainability?.co2SavedKg ? Math.round(profileData.sustainability.co2SavedKg / 0.42) : 5}
              </p>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mt-1">Completed Rides</p>
            </div>
            <div>
              <p className="text-2xl font-black text-emerald-400">
                ₹{profileData.sustainability?.co2SavedKg ? Math.round(profileData.sustainability.co2SavedKg * 42) : 180}
              </p>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mt-1">Money Saved</p>
            </div>
            <div>
              <p className="text-2xl font-black text-indigo-400">
                {profileData.sustainability?.co2SavedKg || 0} kg
              </p>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mt-1">CO₂ Prevented</p>
            </div>
          </div>
        </GlassCard>

        {/* Wallet Preview Widget */}
        <GlassCard 
          onClick={() => navigate('/wallet')}
          className="bg-slate-900/35 border-slate-800/80 p-5 flex items-center justify-between hover:border-blue-500/30 hover:bg-slate-900/50 cursor-pointer transition-all duration-300 rounded-2xl group"
        >
          <div className="flex items-center gap-3 text-left">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center shrink-0 border border-blue-500/20 group-hover:scale-105 transition-transform">
              <WalletIcon size={18} />
            </div>
            <div>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Campus Wallet Balance</p>
              <h4 className="text-lg font-black text-white mt-0.5">₹{profileData.wallet?.balance !== undefined ? profileData.wallet.balance : 500}</h4>
            </div>
          </div>
          <span className="text-xs font-bold text-blue-400 flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
            View Ledger
          </span>
        </GlassCard>

        {/* Sustainability Dashboard */}
        <CO2Dashboard sustainability={profileData.sustainability} />

        {/* Contact Info */}
        <GlassCard className="bg-slate-900/35 border-slate-800/80 p-5 space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-widest border-b border-slate-850 pb-2">Contact Information</h3>
          <div className="space-y-4 text-sm">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center shrink-0">
                <Mail size={16} />
              </div>
              <div>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Email Address</p>
                <p className="font-semibold text-slate-200 mt-0.5">{profileData.email}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center shrink-0">
                <Phone size={16} />
              </div>
              <div>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Phone Number</p>
                <p className="font-semibold text-slate-200 mt-0.5">{profileData.phone}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center shrink-0">
                <MapPin size={16} />
              </div>
              <div>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Home Address</p>
                <p className="font-semibold text-slate-200 mt-0.5">{profileData.address}</p>
              </div>
            </div>
          </div>

          <Button 
            onClick={handleOpenEdit}
            variant="outline" 
            className="w-full mt-4 h-11 border-slate-800 text-slate-300 hover:bg-slate-900 font-bold rounded-xl text-sm"
          >
            Edit Contact Details
          </Button>
        </GlassCard>

        {/* Safety & Verification */}
        <GlassCard className="bg-slate-900/35 border-slate-800/80 p-5 space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-widest border-b border-slate-850 pb-2 flex items-center gap-2">
            <Shield size={16} className="text-emerald-400" />
            Safety & Verification Status
          </h3>
          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-slate-300">Phone Verification</span>
              <Badge variant="success" className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-0.5 rounded-full font-bold">✓ Verified</Badge>
            </div>
            <div className="flex items-center justify-between border-t border-slate-850 pt-2">
              <span className="text-slate-300">Email Verification</span>
              <Badge variant="success" className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-0.5 rounded-full font-bold">✓ Verified</Badge>
            </div>
            <div className="flex items-center justify-between border-t border-slate-850 pt-2">
              <span className="text-slate-300">ID Verification (Govt)</span>
              <Badge variant="success" className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-0.5 rounded-full font-bold">✓ Verified</Badge>
            </div>
          </div>
        </GlassCard>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-3 text-sm">
          <Button 
            onClick={() => setIsSettingsOpen(true)}
            variant="outline" 
            className="flex items-center justify-center gap-2 h-12 border-slate-800 text-slate-300 hover:bg-slate-900 font-bold rounded-xl"
          >
            <Settings size={16} /> Settings
          </Button>
          <Button 
            onClick={() => setIsHelpOpen(true)}
            variant="outline" 
            className="flex items-center justify-center gap-2 h-12 border-slate-800 text-slate-300 hover:bg-slate-900 font-bold rounded-xl"
          >
            <HelpCircle size={16} /> Help & Support
          </Button>
        </div>

        {/* Logout */}
        <Button
          variant="danger"
          size="lg"
          onClick={handleLogout}
          className="w-full h-12 bg-red-600/10 border border-red-500/20 text-red-500 hover:bg-red-600 hover:text-white font-bold rounded-xl flex items-center justify-center gap-2"
        >
          <LogOut size={16} /> Log Out Account
        </Button>
      </div>

      {/* ================= MODALS ================= */}

      {/* 1. Edit details Modal */}
      {isEditOpen && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-950 border border-white/10 rounded-[2rem] w-full max-w-md p-6 glass shadow-2xl space-y-6 text-left animate-fadeIn">
            <div className="flex items-center justify-between border-b border-slate-850 pb-3">
              <h2 className="text-lg font-black text-white">Edit Contact Details</h2>
              <button onClick={() => setIsEditOpen(false)} className="text-slate-500 hover:text-white"><X size={18} /></button>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Full Name</label>
                <input 
                  type="text" 
                  value={editForm.name} 
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  className="input-premium w-full bg-slate-900 border border-slate-850 text-white rounded-xl h-11 text-sm" 
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Email Address</label>
                <input 
                  type="email" 
                  value={editForm.email} 
                  onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                  className="input-premium w-full bg-slate-900 border border-slate-850 text-white rounded-xl h-11 text-sm" 
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Phone Number</label>
                <input 
                  type="text" 
                  value={editForm.phone} 
                  onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                  className="input-premium w-full bg-slate-900 border border-slate-850 text-white rounded-xl h-11 text-sm" 
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Home Address</label>
                <input 
                  type="text" 
                  value={editForm.address} 
                  onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                  className="input-premium w-full bg-slate-900 border border-slate-850 text-white rounded-xl h-11 text-sm" 
                />
              </div>

              <div className="flex gap-3 pt-3 border-t border-slate-850">
                <button
                  type="button"
                  onClick={() => setIsEditOpen(false)}
                  className="flex-1 px-4 py-2.5 text-sm border border-slate-800 text-slate-400 hover:text-white rounded-xl font-bold transition-all text-center"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUploading}
                  className="flex-1 px-4 py-2.5 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition-all text-center flex items-center justify-center gap-1 shadow-lg shadow-blue-500/20"
                >
                  {isUploading ? 'Saving...' : 'Save Details'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. Settings Modal */}
      {isSettingsOpen && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-950 border border-white/10 rounded-[2rem] w-full max-w-md p-6 glass shadow-2xl space-y-6 text-left animate-fadeIn">
            <div className="flex items-center justify-between border-b border-slate-850 pb-3">
              <h2 className="text-lg font-black text-white">App Settings Preferences</h2>
              <button onClick={() => setIsSettingsOpen(false)} className="text-slate-500 hover:text-white"><X size={18} /></button>
            </div>

            <div className="space-y-4">
              {/* Toggle 1 */}
              <div className="flex items-center justify-between py-2 border-b border-slate-900">
                <div className="flex gap-3 items-center">
                  <Globe className="w-5 h-5 text-blue-500" />
                  <div>
                    <p className="text-sm font-bold text-white">Location Sharing</p>
                    <p className="text-xs text-slate-400 mt-0.5">Let captains locate you on GPS map.</p>
                  </div>
                </div>
                <button 
                  onClick={() => setSettings(prev => ({ ...prev, locationSharing: !prev.locationSharing }))}
                  className={`w-11 h-6 rounded-full p-1 transition-colors ${settings.locationSharing ? 'bg-emerald-600' : 'bg-slate-800'}`}
                >
                  <div className={`w-4 h-4 bg-white rounded-full transition-transform ${settings.locationSharing ? 'translate-x-5' : 'translate-x-0'}`} />
                </button>
              </div>

              {/* Toggle 2 */}
              <div className="flex items-center justify-between py-2 border-b border-slate-900">
                <div className="flex gap-3 items-center">
                  <Bell className="w-5 h-5 text-indigo-500" />
                  <div>
                    <p className="text-sm font-bold text-white">Push Notifications</p>
                    <p className="text-xs text-slate-400 mt-0.5">Alerts when captain arrives or offers start.</p>
                  </div>
                </div>
                <button 
                  onClick={() => setSettings(prev => ({ ...prev, pushNotifications: !prev.pushNotifications }))}
                  className={`w-11 h-6 rounded-full p-1 transition-colors ${settings.pushNotifications ? 'bg-emerald-600' : 'bg-slate-800'}`}
                >
                  <div className={`w-4 h-4 bg-white rounded-full transition-transform ${settings.pushNotifications ? 'translate-x-5' : 'translate-x-0'}`} />
                </button>
              </div>

              {/* Toggle 3 */}
              <div className="flex items-center justify-between py-2 border-b border-slate-900">
                <div className="flex gap-3 items-center">
                  <Volume2 className="w-5 h-5 text-purple-500" />
                  <div>
                    <p className="text-sm font-bold text-white">Voice Nav Guiding</p>
                    <p className="text-xs text-slate-400 mt-0.5">Synthesized voice instructions on road.</p>
                  </div>
                </div>
                <button 
                  onClick={() => setSettings(prev => ({ ...prev, audioGuiding: !prev.audioGuiding }))}
                  className={`w-11 h-6 rounded-full p-1 transition-colors ${settings.audioGuiding ? 'bg-emerald-600' : 'bg-slate-800'}`}
                >
                  <div className={`w-4 h-4 bg-white rounded-full transition-transform ${settings.audioGuiding ? 'translate-x-5' : 'translate-x-0'}`} />
                </button>
              </div>

              {/* Toggle 4 */}
              <div className="flex items-center justify-between py-2">
                <div className="flex gap-3 items-center">
                  <Leaf className="w-5 h-5 text-emerald-500" />
                  <div>
                    <p className="text-sm font-bold text-white">Eco Carpool Default</p>
                    <p className="text-xs text-slate-400 mt-0.5">Prioritize carpooling to reduce carbon emissions.</p>
                  </div>
                </div>
                <button 
                  onClick={() => setSettings(prev => ({ ...prev, lowCarbonMode: !prev.lowCarbonMode }))}
                  className={`w-11 h-6 rounded-full p-1 transition-colors ${settings.lowCarbonMode ? 'bg-emerald-600' : 'bg-slate-800'}`}
                >
                  <div className={`w-4 h-4 bg-white rounded-full transition-transform ${settings.lowCarbonMode ? 'translate-x-5' : 'translate-x-0'}`} />
                </button>
              </div>
            </div>

            <div className="flex gap-3 pt-3 border-t border-slate-850">
              <button
                onClick={() => setIsSettingsOpen(false)}
                className="flex-1 px-4 py-2.5 text-sm border border-slate-800 text-slate-400 hover:text-white rounded-xl font-bold transition-all text-center"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveSettings}
                className="flex-1 px-4 py-2.5 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition-all text-center shadow-lg shadow-blue-500/20"
              >
                Save Preferences
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. Help & Support Modal */}
      {isHelpOpen && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-950 border border-white/10 rounded-[2rem] w-full max-w-md p-6 glass shadow-2xl space-y-6 text-left animate-fadeIn max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-850 pb-3">
              <h2 className="text-lg font-black text-white flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-blue-500" /> Help Support Desk
              </h2>
              <button onClick={() => setIsHelpOpen(false)} className="text-slate-500 hover:text-white"><X size={18} /></button>
            </div>

            {/* FAQs */}
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-white uppercase tracking-wider">Frequently Asked Questions</h4>
              
              <div className="space-y-3 text-sm leading-relaxed">
                <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-850">
                  <p className="font-bold text-slate-200">How is the GPS fare calculated?</p>
                  <p className="text-slate-400 mt-1 text-xs">Fares consist of a ₹50 base booking charge + ₹20 per km for Comfort rides, adjusted by surge multipliers during high traffic peaks.</p>
                </div>

                <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-850">
                  <p className="font-bold text-slate-200">How do I trigger emergency SOS?</p>
                  <p className="text-slate-400 mt-1 text-xs">During a ride, click the SOS button in the Live Tracking dashboard to alert emergency support dispatch and broadcast your GPS coordinates.</p>
                </div>

                <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-850">
                  <p className="font-bold text-slate-200">Can I update my email details?</p>
                  <p className="text-slate-400 mt-1 text-xs">Yes! Tap the 'Edit Contact Details' button on the profile page to update your name, email, phone number, and address coordinates.</p>
                </div>
              </div>
            </div>

            {/* Support Message Form */}
            <form onSubmit={handleSubmitTicket} className="space-y-3 pt-3 border-t border-slate-850">
              <h4 className="text-sm font-bold text-white uppercase tracking-wider">Submit a Support Ticket</h4>
              
              <textarea
                placeholder="Describe your issue or query details here..."
                required
                value={supportMessage}
                onChange={(e) => setSupportMessage(e.target.value)}
                rows={3}
                className="w-full p-3 bg-slate-900 border border-slate-850 rounded-xl text-white focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm placeholder:text-slate-600"
              />

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsHelpOpen(false)}
                  className="flex-1 py-2 text-sm border border-slate-800 text-slate-400 hover:text-white rounded-xl font-bold transition-all text-center"
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition-all text-center shadow-lg shadow-blue-500/20"
                >
                  Send Message
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  )
}

export default Profile
