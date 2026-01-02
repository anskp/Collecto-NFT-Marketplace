import React from 'react';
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
  Menu,
  X
} from 'lucide-react';
import { Button } from '../ui/button';

function Sidebar({ isOpen, toggleSidebar }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const menuItems = [
    { path: '/home', icon: Home, label: 'Home' },
    { path: '/feed', icon: ShoppingBag, label: 'Feed' },
    { path: '/marketplace', icon: ShoppingBag, label: 'Marketplace' },
    { path: '/portfolio', icon: Briefcase, label: 'Portfolio' },
    { path: '/mint', icon: Sparkles, label: 'Mint NFT' },
    { path: '/wallet', icon: WalletIcon, label: 'Wallet' },
    { path: '/account', icon: User, label: 'Account' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar */}
      <aside 
        className={`
          fixed top-0 left-0 h-full bg-gradient-to-b from-purple-900 to-purple-800 text-white
          w-64 transform transition-transform duration-300 ease-in-out z-50
          ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="p-6 border-b border-purple-700">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold">NFT Market</h2>
                <p className="text-sm text-purple-300 mt-1">@{user?.username}</p>
              </div>
              <button 
                onClick={toggleSidebar}
                className="lg:hidden text-white hover:bg-purple-700 p-2 rounded"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto py-4">
            <ul className="space-y-1 px-3">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.path);
                
                return (
                  <li key={item.path}>
                    <Link
                      to={item.path}
                      onClick={() => window.innerWidth < 1024 && toggleSidebar()}
                      className={`
                        flex items-center gap-3 px-4 py-3 rounded-lg transition-all
                        ${active 
                          ? 'bg-purple-700 text-white shadow-lg' 
                          : 'text-purple-200 hover:bg-purple-700/50 hover:text-white'
                        }
                      `}
                    >
                      <Icon size={20} />
                      <span className="font-medium">{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-purple-700">
            <Button
              onClick={handleLogout}
              variant="outline"
              className="w-full flex items-center justify-center gap-2 bg-transparent border-purple-600 text-white hover:bg-purple-700"
            >
              <LogOut size={18} />
              Logout
            </Button>
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
