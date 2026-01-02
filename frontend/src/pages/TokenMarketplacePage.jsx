import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/Layout/DashboardLayout';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { useAuth } from '../contexts/AuthContext';
import { Coins, TrendingUp, Search, Filter, ShoppingBag, Building2, Gem } from 'lucide-react';

function TokenMarketplacePage() {
  const { getAuthHeaders } = useAuth();
  const navigate = useNavigate();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('recent');

  useEffect(() => {
    fetchListings();
  }, []);

  const fetchListings = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:5000/api/v1/token-marketplace/listings', {
        headers: getAuthHeaders()
      });
      const data = await response.json();
      if (data.success) {
        setListings(data.data);
      }
    } catch (error) {
      console.error('Error fetching token listings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBuyTokens = (listingId) => {
    navigate(`/token-marketplace/${listingId}`);
  };

  const getIconComponent = (iconId) => {
    const icons = {
      coins: Coins,
      building: Building2,
      gem: Gem,
      trending: TrendingUp
    };
    return icons[iconId] || Coins;
  };

  const filteredListings = listings.filter(listing =>
    listing.token?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    listing.token?.symbol?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-[#F7F9FC] pt-14">
        <div className="max-w-7xl mx-auto px-4 py-8">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-12 h-12 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-lg flex items-center justify-center">
                <Coins className="text-white" size={24} />
              </div>
              <div>
                <h1 className="text-4xl font-bold text-[#1B1B24]">Token Marketplace</h1>
                <p className="text-gray-600">Trade RWA tokens with other users</p>
              </div>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="mb-6 flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search tokens..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"
              />
            </div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"
            >
              <option value="recent">Recently Listed</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="amount">Amount Available</option>
            </select>
            <Button variant="outline" className="flex items-center gap-2">
              <Filter size={20} />
              Filters
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-4 gap-4 mb-8">
            <Card>
              <CardContent className="p-4">
                <p className="text-sm text-gray-600">Active Listings</p>
                <p className="text-2xl font-bold text-yellow-600">{listings.length}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-sm text-gray-600">Unique Tokens</p>
                <p className="text-2xl font-bold text-yellow-600">
                  {new Set(listings.map(l => l.tokenId)).size}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-sm text-gray-600">Total Volume</p>
                <p className="text-2xl font-bold text-yellow-600">
                  {listings.reduce((sum, l) => sum + (parseFloat(l.pricePerToken) * parseInt(l.amount)), 0).toFixed(2)} ETH
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-sm text-gray-600">Avg Price</p>
                <p className="text-2xl font-bold text-yellow-600">
                  {listings.length > 0 ? (listings.reduce((sum, l) => sum + parseFloat(l.pricePerToken), 0) / listings.length).toFixed(4) : '0'} ETH
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Listings Grid */}
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading token listings...</p>
            </div>
          ) : filteredListings.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <Coins size={48} className="mx-auto text-gray-400 mb-4" />
                <h3 className="text-xl font-semibold text-gray-800 mb-2">No Tokens Listed</h3>
                <p className="text-gray-600 mb-6">Be the first to list tokens for sale!</p>
                <Button onClick={() => navigate('/portfolio')} className="bg-yellow-600 hover:bg-yellow-700">
                  Go to Portfolio
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredListings.map((listing) => {
                const IconComponent = getIconComponent(listing.token?.icon);
                const totalValue = parseFloat(listing.pricePerToken) * parseInt(listing.amount);
                
                return (
                  <Card key={listing.id} className="overflow-hidden hover:shadow-xl transition-all hover:-translate-y-1">
                    <div className="bg-gradient-to-br from-yellow-400 to-orange-500 p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center">
                          <IconComponent size={32} className="text-white" />
                        </div>
                        <Badge className="bg-white/20 text-white border-white/30">
                          {listing.token?.blockchain || 'ethereum'}
                        </Badge>
                      </div>
                      <h3 className="text-2xl font-bold text-white mb-1">{listing.token?.name}</h3>
                      <p className="text-white/80 text-sm">{listing.token?.symbol}</p>
                    </div>
                    
                    <CardContent className="p-6">
                      {listing.token?.description && (
                        <p className="text-sm text-gray-600 mb-4 line-clamp-2">{listing.token.description}</p>
                      )}
                      
                      <div className="space-y-3 mb-4">
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-600">Available</span>
                          <span className="font-semibold text-gray-800">
                            {parseInt(listing.amount).toLocaleString()} {listing.token?.symbol}
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-600">Price per Token</span>
                          <span className="font-semibold text-yellow-600">
                            {parseFloat(listing.pricePerToken).toFixed(6)} ETH
                          </span>
                        </div>
                        <div className="flex justify-between items-center pt-2 border-t">
                          <span className="text-sm font-medium text-gray-700">Total Value</span>
                          <span className="text-lg font-bold text-yellow-600">
                            {totalValue.toFixed(4)} ETH
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
                        <span>Seller: @{listing.seller?.username}</span>
                        <span>{new Date(listing.createdAt).toLocaleDateString()}</span>
                      </div>

                      <Button
                        onClick={() => handleBuyTokens(listing.id)}
                        className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 hover:opacity-90"
                      >
                        <ShoppingBag size={16} className="mr-2" />
                        Buy Tokens
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

export default TokenMarketplacePage;
