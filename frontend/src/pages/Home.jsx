import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { useAuth } from '../contexts/AuthContext';

function Home() {
  const { user, logout, isAuthenticated } = useAuth();

  const handleLogout = () => {
    logout();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-gray-800 mb-4">NFT Marketplace</h1>
        <p className="text-xl text-gray-600 mb-8">Create, trade, and collect unique NFT characters</p>
        
        {isAuthenticated() ? (
          <div className="space-y-4">
            <div className="mb-6">
              <p className="text-lg text-gray-700">Welcome back, <span className="font-semibold text-purple-600">{user?.username}</span>!</p>
            </div>
            
            <div className="space-y-4">
              <Link to="/create">
                <Button size="lg" className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-4 text-lg">
                  Create NFT
                </Button>
              </Link>
              
              <div className="flex justify-center gap-4">
                <Button 
                  onClick={handleLogout}
                  variant="outline"
                  className="px-6 py-2"
                >
                  Logout
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="space-y-4">
              <Link to="/create">
                <Button size="lg" className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-4 text-lg">
                  Create NFT
                </Button>
              </Link>
              
              <div className="flex justify-center gap-4">
                <Link to="/login">
                  <Button variant="outline" className="px-6 py-2">
                    Login
                  </Button>
                </Link>
                <Link to="/register">
                  <Button className="bg-green-600 hover:bg-green-700 text-white px-6 py-2">
                    Register
                  </Button>
                </Link>
              </div>
            </div>
            
            <div className="text-sm text-gray-500">
              <p>Sign up to get your own ETH and Solana wallets!</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Home;
