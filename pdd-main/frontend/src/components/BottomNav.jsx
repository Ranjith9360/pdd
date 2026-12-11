import { Home, Map, User, CreditCard, LayoutDashboard } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

const BottomNav = () => {
  const location = useLocation();
  
  const navItems = [
    { icon: <Home className="w-6 h-6" />, label: 'Home', path: '/app-home' },
    { icon: <Map className="w-6 h-6" />, label: 'Rides', path: '/dashboard/passenger' },
    { icon: <LayoutDashboard className="w-6 h-6" />, label: 'Driver', path: '/dashboard/driver' },
    { icon: <User className="w-6 h-6" />, label: 'Profile', path: '/profile' }
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 px-6 pb-6 pt-2 bg-gradient-to-t from-[#0f111a] via-[#0f111a]/95 to-transparent">
      <div className="max-w-md mx-auto bg-slate-900/80 backdrop-blur-2xl border border-slate-800/50 rounded-[2rem] p-2 flex items-center justify-around shadow-2xl">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.label}
              to={item.path}
              className={`relative flex flex-col items-center justify-center p-3 rounded-2xl transition-all duration-300 ${
                isActive ? 'text-blue-500 scale-110' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              {item.icon}
              <span className={`text-[10px] mt-1 font-bold ${isActive ? 'opacity-100' : 'opacity-0'}`}>
                {item.label}
              </span>
              {isActive && (
                <div className="absolute -top-1 w-1 h-1 bg-blue-500 rounded-full shadow-[0_0_10px_#3b82f6]"></div>
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

export default BottomNav;
