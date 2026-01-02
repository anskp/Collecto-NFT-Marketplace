import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/Layout/DashboardLayout';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { useAuth } from '../contexts/AuthContext';
import { ShoppingCart, Eye, Heart, Filter, Search, TrendingUp } from 'lucide-react';
import CharacterPreview from '../components/CharacterPreview/CharacterPreview';

function NFTMarketplace() {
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
      const response = await fetch('http://localhost:5000/api/v1/marketplace/listings', {
        headers: getAuthHeaders()
      });
      const data = await response.json();
      if (data.success) {
        setListings(data.data);
      }
    } catch (error) {
      console.error('Error fetching listings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBuyNFT = async (listingId) => {
    // This will be implemented with wallet selection modal
    navigate(`/marketplace/nft/${listingId}`);
  };

  const filteredListings = listings.filter(listing =>
    listing.nft?.metadata?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    listing.nft?.collection?.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-[#F7F9FC] pt-14">
        <div className="max-w-7xl mx-auto px-4 py-8">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                <ShoppingCart className="text-white" size={24} />
              </div>
              <div>
                <h1 className="text-4xl font-bold text-[#1B1B24]">NFT Marketplace</h1>
                <p className="text-gray-600">Discover and collect unique NFTs</p>
              </div>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="mb-6 flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search NFTs or collections..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="recent">Recently Listed</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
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
                <p className="text-sm text-gray-600">Total Listings</p>
                <p className="text-2xl font-bold text-purple-600">{listings.length}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-sm text-gray-600">Floor Price</p>
                <p className="text-2xl font-bold text-purple-600">
                  {listings.length > 0 ? Math.min(...listings.map(l => parseFloat(l.price))).toFixed(2) : '0'} ETH
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-sm text-gray-600">Total Volume</p>
                <p className="text-2xl font-bold text-purple-600">
                  {listings.reduce((sum, l) => sum + parseFloat(l.price), 0).toFixed(2)} ETH
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-sm text-gray-600">Active Sellers</p>
                <p className="text-2xl font-bold text-purple-600">
                  {new Set(listings.map(l => l.sellerId)).size}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Listings Grid */}
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading NFTs...</p>
            </div>
          ) : filteredListings.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <ShoppingCart size={48} className="mx-auto text-gray-400 mb-4" />
                <h3 className="text-xl font-semibold text-gray-800 mb-2">No NFTs Listed</h3>
                <p className="text-gray-600 mb-6">Be the first to list an NFT for sale!</p>
                <Button onClick={() => navigate('/portfolio')} className="bg-purple-600 hover:bg-purple-700">
                  Go to Portfolio
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredListings.map((listing) => (
                <Card key={listing.id} className="overflow-hidden hover:shadow-xl transition-all hover:-translate-y-1 cursor-pointer group">
                  <div className="relative aspect-square bg-white border-b">
                    {listing.nft?.metadata?.traits ? (
                      <CharacterPreview traits={listing.nft.metadata.traits} />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-purple-100 to-pink-100">
                        <ShoppingCart size={48} className="text-purple-400" />
                      </div>
                    )}
                    <div className="absolute top-2 right-2 flex gap-2">
                      <button className="bg-white/90 backdrop-blur-sm rounded-full p-2 hover:bg-white transition-colors">
                        <Heart size={16} className="text-gray-700" />
                      </button>
                      <div className="bg-white/90 backdrop-blur-sm rounded-full px-3 py-1 flex items-center gap-1">
                        <Eye size={14} className="text-gray-700" />
                        <span className="text-xs font-semibold">0</span>
                      </div>
                    </div>
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors"></div>
                  </div>
                  <CardContent className="p-4">
                    <div className="mb-2">
                      <p className="text-xs text-gray-500">{listing.nft?.collection?.name}</p>
                      <h3 className="font-bold text-gray-800 truncate">
                        {listing.nft?.metadata?.name || `NFT #${listing.nft?.tokenId}`}
                      </h3>
                    </div>
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <p className="text-xs text-gray-500">Price</p>
                        <p className="text-lg font-bold text-purple-600">{listing.price} ETH</p>
                      </div>
                      <Badge variant="outline" className="text-xs">
                        #{listing.nft?.tokenId}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
                      <span>Seller: @{listing.seller?.username}</span>
                    </div>
                    <Button
                      onClick={() => handleBuyNFT(listing.id)}
                      className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:opacity-90"
                    >
                      <ShoppingCart size={16} className="mr-2" />
                      Buy Now
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

export default NFTMarketplace;
