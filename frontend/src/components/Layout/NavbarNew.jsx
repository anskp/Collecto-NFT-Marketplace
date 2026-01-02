import { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { 
  Home, 
  ShoppingBag, 
  Users,
  Store,
  Search,
  Bell,
  MessageCircle,
  Menu,
  Settings,
  LogOut,
  HelpCircle,
  Moon,
  MessageSquare,
  ChevronRight,
  Wallet as WalletIcon,
  Sparkles
} from 'lucide-react';

function NavbarNew() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = useRef(null);

  const centerNavItems = [
    { path: '/home', icon: Home, label: 'Home' },
    { path: '/marketplace', icon: ShoppingBag, label: 'Marketplace' },
    { path: '/mint', icon: Sparkles, label: 'Mint NFT' },
    { path: '/portfolio', icon: Store, label: 'Portfolio' },
  ];

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setActiveDropdown(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleToggle = (dropdown) => {
    setActiveDropdown(prev => prev === dropdown ? null : dropdown);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
    setActiveDropdown(null);
  };

  const isActive = (path) => location.pathname === path;

  return (
    <header className="bg-white shadow-md fixed top-0 left-0 right-0 z-50 border-b border-gray-200">
      <div className="h-14 px-4 flex items-center justify-between">
        {/* LEFT SECTION - Logo & Search */}
        <div className="flex items-center space-x-2 flex-1">
          <Link to="/home" className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-gradient-to-br from-[#44C8F5] to-[#4E8BFF] rounded-full flex items-center justify-center shadow-lg">
              <Sparkles size={24} className="text-white" />
            </div>
          </Link>
          
          <div className="relative hidden md:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search NFT Marketplace"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-[#F7F9FC] text-[#1B1B24] pl-10 pr-4 py-2 rounded-full w-64 focus:outline-none focus:ring-2 focus:ring-[#44C8F5] placeholder-gray-400 border border-gray-200"
            />
          </div>
        </div>

        {/* CENTER SECTION - Navigation Icons */}
        <div className="hidden lg:flex items-center justify-center space-x-2 flex-1">
          {centerNavItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`relative px-12 py-2 rounded-lg transition-all group ${
                  active 
                    ? 'text-[#44C8F5]' 
                    : 'text-[#1B1B24] hover:bg-[#F7F9FC]'
                }`}
                title={item.label}
              >
                <Icon size={24} />
                {active && (
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#44C8F5] rounded-t-lg"></div>
                )}
              </Link>
            );
          })}
        </div>

        {/* RIGHT SECTION - Menu, Messenger, Notifications, Profile */}
        <div ref={dropdownRef} className="flex items-center justify-end space-x-2 flex-1">
          {/* Menu Button */}
          <div className="relative">
            <button
              onClick={() => handleToggle('menu')}
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                activeDropdown === 'menu' ? 'bg-[#44C8F5] text-white' : 'bg-[#F7F9FC] hover:bg-gray-200 text-[#1B1B24]'
              }`}
            >
              <Menu size={20} />
            </button>

            {/* Menu Dropdown */}
            {activeDropdown === 'menu' && (
              <div className="absolute right-0 mt-2 w-96 bg-white rounded-lg shadow-2xl border border-gray-200 overflow-hidden">
                <div className="p-2">
                  <h2 className="text-[#1B1B24] text-2xl font-bold px-2 py-2">Menu</h2>
                  
                  <div className="relative mb-2">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                    <input
                      type="text"
                      placeholder="Search menu"
                      className="w-full bg-[#F7F9FC] text-[#1B1B24] pl-10 pr-4 py-2 rounded-lg focus:outline-none placeholder-gray-400 border border-gray-200"
                    />
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-gray-500 text-sm font-semibold px-2 py-2">Social</h3>
                    
                    <Link
                      to="/friends"
                      className="flex items-center space-x-3 p-2 rounded-lg hover:bg-[#F7F9FC] text-[#1B1B24]"
                      onClick={() => setActiveDropdown(null)}
                    >
                      <div className="w-9 h-9 bg-gradient-to-br from-[#44C8F5] to-[#4E8BFF] rounded-lg flex items-center justify-center shadow">
                        <Users size={20} className="text-white" />
                      </div>
                      <div className="flex-1">
                        <div className="font-semibold">Friends</div>
                        <div className="text-xs text-gray-500">Connect with people</div>
                      </div>
                    </Link>



                    <Link
                      to="/wallet"
                      className="flex items-center space-x-3 p-2 rounded-lg hover:bg-[#F7F9FC] text-[#1B1B24]"
                      onClick={() => setActiveDropdown(null)}
                    >
                      <div className="w-9 h-9 bg-yellow-500 rounded-lg flex items-center justify-center shadow">
                        <WalletIcon size={20} className="text-white" />
                      </div>
                      <div className="flex-1">
                        <div className="font-semibold">Wallet</div>
                        <div className="text-xs text-gray-500">Manage your wallets</div>
                      </div>
                    </Link>

                    <Link
                      to="/account"
                      className="flex items-center space-x-3 p-2 rounded-lg hover:bg-[#F7F9FC] text-[#1B1B24]"
                      onClick={() => setActiveDropdown(null)}
                    >
                      <div className="w-9 h-9 bg-gray-500 rounded-lg flex items-center justify-center shadow">
                        <Settings size={20} className="text-white" />
                      </div>
                      <div className="flex-1">
                        <div className="font-semibold">Settings</div>
                        <div className="text-xs text-gray-500">Account settings</div>
                      </div>
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Messenger Button */}
          <button className="w-10 h-10 bg-[#F7F9FC] hover:bg-gray-200 rounded-full flex items-center justify-center transition-colors">
            <MessageCircle size={20} className="text-[#1B1B24]" />
          </button>

          {/* Notifications Button */}
          <button 
            onClick={() => handleToggle('notifications')}
            className="w-10 h-10 bg-[#F7F9FC] hover:bg-gray-200 rounded-full flex items-center justify-center relative transition-colors"
          >
            <Bell size={20} className="text-[#1B1B24]" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-[#FF2E2E] rounded-full"></span>
          </button>

          {activeDropdown === 'notifications' && (
            <div className="absolute top-14 right-0 w-96 bg-white rounded-lg shadow-2xl border border-gray-200 overflow-hidden">
              <div className="p-4">
                <h2 className="text-[#1B1B24] text-xl font-bold mb-3">Notifications</h2>
                <div className="text-center py-8 text-gray-500">
                  <Bell size={48} className="mx-auto mb-2 text-gray-300" />
                  <p>No new notifications</p>
                </div>
              </div>
            </div>
          )}

          {/* Profile Dropdown */}
          <div className="relative">
            <button
              onClick={() => handleToggle('profile')}
              className="flex items-center space-x-2 hover:opacity-80 transition-opacity"
            >
              <div className="w-10 h-10 bg-gradient-to-br from-[#44C8F5] to-[#4E8BFF] rounded-full flex items-center justify-center overflow-hidden shadow-lg">
                {user?.profileImage ? (
                  <img src={`http://localhost:5000${user.profileImage}`} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-white font-semibold text-sm">
                    {user?.username?.charAt(0).toUpperCase() || 'U'}
                  </span>
                )}
              </div>
            </button>

            {/* Profile Dropdown Menu */}
            {activeDropdown === 'profile' && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-2xl border border-gray-200 overflow-hidden">
                <div className="p-2">
                  {/* User Profile Section */}
                  <Link
                    to="/profile"
                    className="flex items-center space-x-3 p-2 rounded-lg hover:bg-[#F7F9FC] mb-2"
                    onClick={() => setActiveDropdown(null)}
                  >
                    <div className="w-14 h-14 bg-gradient-to-br from-[#44C8F5] to-[#4E8BFF] rounded-full flex items-center justify-center overflow-hidden shadow-lg">
                      {user?.profileImage ? (
                        <img src={`http://localhost:5000${user.profileImage}`} alt="Profile" className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-white font-bold text-xl">
                          {user?.username?.charAt(0).toUpperCase() || 'U'}
                        </span>
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="text-[#1B1B24] font-semibold">{user?.username}</div>
                      <div className="text-gray-500 text-sm">See your profile</div>
                    </div>
                  </Link>

                  <div className="border-t border-gray-200 my-2"></div>

                  <button className="w-full flex items-center justify-between p-2 rounded-lg hover:bg-[#F7F9FC] text-[#1B1B24] mb-1">
                    <div className="flex items-center space-x-3">
                      <div className="w-9 h-9 bg-[#F7F9FC] rounded-full flex items-center justify-center">
                        <Users size={18} />
                      </div>
                      <span className="font-semibold">See all profiles</span>
                    </div>
                  </button>

                  <div className="border-t border-gray-200 my-2"></div>

                  {/* Settings Options */}
                  <Link
                    to="/account"
                    className="flex items-center justify-between p-2 rounded-lg hover:bg-[#F7F9FC] text-[#1B1B24] mb-1"
                    onClick={() => setActiveDropdown(null)}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-9 h-9 bg-[#F7F9FC] rounded-full flex items-center justify-center">
                        <Settings size={18} />
                      </div>
                      <span className="font-semibold">Settings & privacy</span>
                    </div>
                    <ChevronRight size={18} className="text-gray-400" />
                  </Link>

                  <button className="w-full flex items-center justify-between p-2 rounded-lg hover:bg-[#F7F9FC] text-[#1B1B24] mb-1">
                    <div className="flex items-center space-x-3">
                      <div className="w-9 h-9 bg-[#F7F9FC] rounded-full flex items-center justify-center">
                        <HelpCircle size={18} />
                      </div>
                      <span className="font-semibold">Help & support</span>
                    </div>
                    <ChevronRight size={18} className="text-gray-400" />
                  </button>

                  <button className="w-full flex items-center justify-between p-2 rounded-lg hover:bg-[#F7F9FC] text-[#1B1B24] mb-1">
                    <div className="flex items-center space-x-3">
                      <div className="w-9 h-9 bg-[#F7F9FC] rounded-full flex items-center justify-center">
                        <Moon size={18} />
                      </div>
                      <span className="font-semibold">Display & accessibility</span>
                    </div>
                    <ChevronRight size={18} className="text-gray-400" />
                  </button>

                  <button className="w-full flex items-center justify-between p-2 rounded-lg hover:bg-[#F7F9FC] text-[#1B1B24] mb-1">
                    <div className="flex items-center space-x-3">
                      <div className="w-9 h-9 bg-[#F7F9FC] rounded-full flex items-center justify-center">
                        <MessageSquare size={18} />
                      </div>
                      <div className="text-left">
                        <div className="font-semibold">Give feedback</div>
                        <div className="text-xs text-gray-500">CTRL B</div>
                      </div>
                    </div>
                  </button>

                  <div className="border-t border-gray-200 my-2"></div>

                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center space-x-3 p-2 rounded-lg hover:bg-[#F7F9FC] text-[#1B1B24]"
                  >
                    <div className="w-9 h-9 bg-[#F7F9FC] rounded-full flex items-center justify-center">
                      <LogOut size={18} />
                    </div>
                    <span className="font-semibold">Log out</span>
                  </button>

                  <div className="border-t border-gray-200 mt-2 pt-2">
                    <div className="text-xs text-gray-500 px-2">
                      Privacy · Terms · Advertising · Ad choices · Cookies · More
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      <div className="lg:hidden border-t border-gray-200 px-2 py-2 bg-white">
        <div className="flex gap-2 overflow-x-auto">
          {centerNavItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg whitespace-nowrap ${
                  active 
                    ? 'bg-[#44C8F5] text-white' 
                    : 'bg-[#F7F9FC] text-[#1B1B24]'
                }`}
              >
                <Icon size={18} />
                <span className="text-sm font-medium">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </header>
  );
}

export default NavbarNew;
