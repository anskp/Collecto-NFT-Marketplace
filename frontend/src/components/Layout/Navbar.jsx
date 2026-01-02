import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { 
  Home, 
  ShoppingBag, 
  Briefcase, 
  Sparkles, 
  User, 
  Wallet as WalletIcon,
  LogOut,
  ChevronDown,
  Settings
} from 'lucide-react';
import { Button } from '../ui/button';

function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const mainMenuItems = [
    { path: '/home', icon: Home, label: 'Home' },
    { path: '/feed', icon: ShoppingBag, label: 'Feed' },
    { path: '/marketplace', icon: ShoppingBag, label: 'Marketplace' },
    { path: '/portfolio', icon: Briefcase, label: 'Portfolio' },
    { path: '/mint', icon: Sparkles, label: 'Mint NFT' },
  ];

  const profileMenuItems = [
    { path: '/profile', icon: User, label: 'My Profile' },
    { path: '/wallet', icon: WalletIcon, label: 'Wallet' },
    { path: '/account', icon: Settings, label: 'Account Settings' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="bg-gradient-to-r from-purple-900 to-purple-800 text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/home" className="flex items-center gap-2">
            <Sparkles size={28} className="text-purple-300" />
            <span className="text-xl font-bold">NFT Market</span>
          </Link>

          {/* Main Menu */}
          <div className="hidden md:flex items-center gap-1">
            {mainMenuItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.path);
              
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`
                    flex items-center gap-2 px-4 py-2 rounded-lg transition-all
                    ${active 
                      ? 'bg-purple-700 text-white' 
                      : 'text-purple-200 hover:bg-purple-700/50 hover:text-white'
                    }
                  `}
                >
                  <Icon size={18} />
                  <span className="font-medium">{item.label}</span>
                </Link>
              );
            })}
          </div>

          {/* Profile Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className="flex items-center gap-3 px-4 py-2 rounded-lg hover:bg-purple-700 transition-all"
            >
              <div className="w-8 h-8 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center text-white font-bold overflow-hidden">
                {user?.profileImage ? (
                  <img src={`http://localhost:5000${user.profileImage}`} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  user?.username?.charAt(0).toUpperCase()
                )}
              </div>
              <div className="hidden md:block text-left">
                <p className="text-sm font-semibold">{user?.username}</p>
                <p className="text-xs text-purple-300">{user?.email}</p>
              </div>
              <ChevronDown size={16} className={`transition-transform ${showProfileMenu ? 'rotate-180' : ''}`} />
            </button>

            {/* Dropdown Menu */}
            {showProfileMenu && (
              <>
                <div 
                  className="fixed inset-0 z-10" 
                  onClick={() => setShowProfileMenu(false)}
                />
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-xl py-2 z-20">
                  {/* User Info */}
                  <div className="px-4 py-3 border-b">
                    <p className="text-sm font-semibold text-gray-800">{user?.username}</p>
                    <p className="text-xs text-gray-600">{user?.email}</p>
                  </div>

                  {/* Profile Menu Items */}
                  {profileMenuItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.path}
                        to={item.path}
                        onClick={() => setShowProfileMenu(false)}
                        className="flex items-center gap-3 px-4 py-3 hover:bg-gray-100 transition-colors text-gray-700"
                      >
                        <Icon size={18} />
                        <span className="text-sm font-medium">{item.label}</span>
                      </Link>
                    );
                  })}

                  {/* Logout */}
                  <div className="border-t mt-2 pt-2">
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-3 px-4 py-3 hover:bg-red-50 transition-colors text-red-600 w-full"
                    >
                      <LogOut size={18} />
                      <span className="text-sm font-medium">Logout</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Mobile Menu */}
        <div className="md:hidden pb-4">
          <div className="flex flex-wrap gap-2">
            {mainMenuItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.path);
              
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`
                    flex items-center gap-2 px-3 py-2 rounded-lg transition-all text-sm
                    ${active 
                      ? 'bg-purple-700 text-white' 
                      : 'text-purple-200 hover:bg-purple-700/50 hover:text-white'
                    }
                  `}
                >
                  <Icon size={16} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
