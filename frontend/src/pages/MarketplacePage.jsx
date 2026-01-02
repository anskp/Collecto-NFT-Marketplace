import React, { useState, useEffect } from 'react';
import DashboardLayout from '../components/Layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Search, Filter, SlidersHorizontal, Coins, Image as ImageIcon, Wallet, X, CheckCircle, AlertCircle } from 'lucide-react';
import CharacterPreview from '../components/CharacterPreview/CharacterPreview';
import { useAuth } from '../contexts/AuthContext';

function MarketplacePage() {
  const { getAuthHeaders } = useAuth();
  const [nftListings, setNftListings] = useState([]);
  const [tokenListings, setTokenListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('nfts'); // 'nfts' or 'tokens'
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('recent');
  
  // Buy modal state
  const [showBuyModal, setShowBuyModal] = useState(false);
  const [selectedListing, setSelectedListing] = useState(null);
  const [wallets, setWallets] = useState([]);
  const [selectedWallet, setSelectedWallet] = useState(null);
  const [buyAmount, setBuyAmount] = useState(1);
  const [buying, setBuying] = useState(false);
  const [buySuccess, setBuySuccess] = useState(false);
  const [buyError, setBuyError] = useState(null);

  useEffect(() => {
    fetchListings();
    fetchWallets();
  }, []);

  const fetchListings = async () => {
    try {
      setLoading(true);
      const [nftRes, tokenRes] = await Promise.all([
        fetch('http://localhost:5000/api/v1/marketplace/listings', {
          headers: getAuthHeaders()
        }),
        fetch('http://localhost:5000/api/v1/token-marketplace/listings', {
          headers: getAuthHeaders()
        })
      ]);

      const nftData = await nftRes.json();
      const tokenData = await tokenRes.json();

      if (nftData.success) {
        setNftListings(nftData.data);
      }
      if (tokenData.success) {
        setTokenListings(tokenData.data);
      }
    } catch (error) {
      console.error('Error fetching listings:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchWallets = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/v1/wallets', {
        headers: getAuthHeaders()
      });
      const data = await response.json();
      if (data.success) {
        setWallets(data.data);
        if (data.data.length > 0) {
          setSelectedWallet(data.data[0].id);
        }
      }
    } catch (error) {
      console.error('Error fetching wallets:', error);
    }
  };

  const handleBuyClick = (listing) => {
    setSelectedListing(listing);
    setBuyAmount(1);
    setBuySuccess(false);
    setBuyError(null);
    setShowBuyModal(true);
  };

  const handleBuyNFT = async () => {
    if (!selectedWallet) {
      setBuyError('Please select a wallet');
      return;
    }

    try {
      setBuying(true);
      setBuyError(null);

      const response = await fetch(`http://localhost:5000/api/v1/marketplace/buy/${selectedListing.id}`, {
        method: 'POST',
        headers: {
          ...getAuthHeaders(),
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ walletId: selectedWallet })
      });

      const data = await response.json();

      if (data.success) {
        setBuySuccess(true);
        setTimeout(() => {
          setShowBuyModal(false);
          fetchListings(); // Refresh listings
        }, 2000);
      } else {
        setBuyError(data.message || 'Failed to buy NFT');
      }
    } catch (error) {
      setBuyError(error.message || 'Failed to buy NFT');
    } finally {
      setBuying(false);
    }
  };

  const handleBuyTokens = async () => {
    if (!selectedWallet) {
      setBuyError('Please select a wallet');
      return;
    }

    if (buyAmount <= 0 || buyAmount > parseInt(selectedListing.amount)) {
      setBuyError('Invalid amount');
      return;
    }

    try {
      setBuying(true);
      setBuyError(null);

      const response = await fetch(`http://localhost:5000/api/v1/token-marketplace/buy/${selectedListing.id}`, {
        method: 'POST',
        headers: {
          ...getAuthHeaders(),
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ 
          walletId: selectedWallet,
          amount: buyAmount
        })
      });

      const data = await response.json();

      if (data.success) {
        setBuySuccess(true);
        setTimeout(() => {
          setShowBuyModal(false);
          fetchListings(); // Refresh listings
        }, 2000);
      } else {
        setBuyError(data.message || 'Failed to buy tokens');
      }
    } catch (error) {
      setBuyError(error.message || 'Failed to buy tokens');
    } finally {
      setBuying(false);
    }
  };

  const currentListings = activeTab === 'nfts' ? nftListings : tokenListings;
  const filteredListings = currentListings.filter(listing => {
    const searchLower = searchTerm.toLowerCase();
    if (activeTab === 'nfts') {
      return listing.nft?.metadata?.name?.toLowerCase().includes(searchLower) ||
             listing.nft?.collection?.name?.toLowerCase().includes(searchLower);
    } else {
      return listing.token?.name?.toLowerCase().includes(searchLower) ||
             listing.token?.symbol?.toLowerCase().includes(searchLower);
    }
  });

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Marketplace</h1>
          <p className="text-lg text-gray-600">
            Browse and purchase NFTs and RWA Tokens
          </p>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          <Button
            onClick={() => setActiveTab('nfts')}
            variant={activeTab === 'nfts' ? 'default' : 'outline'}
            className={activeTab === 'nfts' ? 'bg-purple-600 hover:bg-purple-700' : ''}
          >
            <ImageIcon size={18} className="mr-2" />
            NFTs ({nftListings.length})
          </Button>
          <Button
            onClick={() => setActiveTab('tokens')}
            variant={activeTab === 'tokens' ? 'default' : 'outline'}
            className={activeTab === 'tokens' ? 'bg-purple-600 hover:bg-purple-700' : ''}
          >
            <Coins size={18} className="mr-2" />
            RWA Tokens ({tokenListings.length})
          </Button>
        </div>

        {/* Search and Filters */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Search NFTs..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              {/* Sort */}
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                <option value="recent">Most Recent</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="popular">Most Popular</option>
              </select>

              {/* Type Filter */}
              <Button variant="outline" className="flex items-center gap-2">
                <Filter size={18} />
                Filters
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Stats Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-purple-600">
                {activeTab === 'nfts' ? nftListings.length : tokenListings.length}
              </p>
              <p className="text-sm text-gray-600">Total Listings</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-blue-600">
                {activeTab === 'nfts' 
                  ? nftListings.reduce((sum, l) => sum + parseFloat(l.price || 0), 0).toFixed(2)
                  : tokenListings.reduce((sum, l) => sum + (parseFloat(l.pricePerToken || 0) * parseFloat(l.amount || 0)), 0).toFixed(2)
                } ETH
              </p>
              <p className="text-sm text-gray-600">Total Volume</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-green-600">
                {activeTab === 'nfts' && nftListings.length > 0
                  ? Math.min(...nftListings.map(l => parseFloat(l.price || 0))).toFixed(2)
                  : activeTab === 'tokens' && tokenListings.length > 0
                  ? Math.min(...tokenListings.map(l => parseFloat(l.pricePerToken || 0))).toFixed(2)
                  : '0'
                } ETH
              </p>
              <p className="text-sm text-gray-600">Floor Price</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-pink-600">
                {new Set(currentListings.map(l => l.sellerId)).size}
              </p>
              <p className="text-sm text-gray-600">Active Sellers</p>
            </CardContent>
          </Card>
        </div>

        {/* Listings Grid */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading listings...</p>
          </div>
        ) : filteredListings.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              {activeTab === 'nfts' ? <ImageIcon size={48} className="mx-auto text-gray-400 mb-4" /> : <Coins size={48} className="mx-auto text-gray-400 mb-4" />}
              <h3 className="text-xl font-semibold text-gray-800 mb-2">No {activeTab === 'nfts' ? 'NFTs' : 'Tokens'} Listed</h3>
              <p className="text-gray-600 mb-6">Be the first to list {activeTab === 'nfts' ? 'an NFT' : 'tokens'} for sale!</p>
              <Button onClick={() => window.location.href = '/portfolio'} className="bg-purple-600 hover:bg-purple-700">
                Go to Portfolio
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeTab === 'nfts' ? (
              // NFT Listings
              filteredListings.map((listing) => (
                <Card key={listing.id} className="overflow-hidden hover:shadow-xl transition-shadow">
                  <div className="relative">
                    <div className="aspect-square bg-white border-b">
                      {listing.nft?.metadata?.traits ? (
                        <CharacterPreview traits={listing.nft.metadata.traits} />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-purple-100 to-pink-100">
                          <ImageIcon size={48} className="text-purple-400" />
                        </div>
                      )}
                    </div>
                    <Badge className="absolute top-3 right-3 bg-purple-600 text-white">
                      #{listing.nft?.tokenId}
                    </Badge>
                  </div>
                  
                  <CardContent className="p-4">
                    <p className="text-xs text-gray-500 mb-1">{listing.nft?.collection?.name}</p>
                    <h3 className="font-bold text-lg mb-2 truncate">
                      {listing.nft?.metadata?.name || `NFT #${listing.nft?.tokenId}`}
                    </h3>
                    
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-6 h-6 bg-gradient-to-br from-blue-400 to-purple-400 rounded-full"></div>
                      <p className="text-sm text-gray-600">@{listing.seller?.username}</p>
                    </div>

                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <p className="text-xs text-gray-500">Price</p>
                        <p className="text-lg font-bold text-purple-600">{listing.price} ETH</p>
                      </div>
                    </div>

                    <Button 
                      onClick={() => handleBuyClick(listing)}
                      className="w-full bg-purple-600 hover:bg-purple-700"
                    >
                      Buy Now
                    </Button>
                  </CardContent>
                </Card>
              ))
            ) : (
              // Token Listings
              filteredListings.map((listing) => (
                <Card key={listing.id} className="overflow-hidden hover:shadow-xl transition-shadow">
                  <div className="relative bg-gradient-to-br from-purple-500 to-pink-500 p-8">
                    <div className="text-center text-white">
                      {listing.token?.icon ? (
                        <img src={listing.token.icon} alt={listing.token.name} className="w-20 h-20 mx-auto mb-4 rounded-full" />
                      ) : (
                        <Coins size={64} className="mx-auto mb-4" />
                      )}
                      <h3 className="text-2xl font-bold">{listing.token?.symbol}</h3>
                    </div>
                  </div>
                  
                  <CardContent className="p-4">
                    <h3 className="font-bold text-lg mb-2">{listing.token?.name}</h3>
                    
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-6 h-6 bg-gradient-to-br from-blue-400 to-purple-400 rounded-full"></div>
                      <p className="text-sm text-gray-600">@{listing.seller?.username}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-2 mb-4">
                      <div>
                        <p className="text-xs text-gray-500">Price per Token</p>
                        <p className="text-sm font-bold text-purple-600">{listing.pricePerToken} ETH</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Available</p>
                        <p className="text-sm font-bold text-gray-800">{listing.amount}</p>
                      </div>
                    </div>

                    <Button 
                      onClick={() => handleBuyClick(listing)}
                      className="w-full bg-purple-600 hover:bg-purple-700"
                    >
                      Buy Tokens
                    </Button>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        )}

        {/* Buy Modal */}
        {showBuyModal && selectedListing && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <Card className="w-full max-w-md">
              <CardHeader className="flex flex-row items-center justify-between border-b pb-4">
                <CardTitle>
                  {activeTab === 'nfts' ? 'Buy NFT' : 'Buy Tokens'}
                </CardTitle>
                <button
                  onClick={() => setShowBuyModal(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X size={24} />
                </button>
              </CardHeader>
              <CardContent className="p-6">
                {buySuccess ? (
                  <div className="text-center py-8">
                    <CheckCircle size={64} className="mx-auto text-green-500 mb-4" />
                    <h3 className="text-xl font-bold text-gray-800 mb-2">Purchase Successful!</h3>
                    <p className="text-gray-600">
                      {activeTab === 'nfts' 
                        ? 'The NFT has been transferred to your wallet'
                        : 'The tokens have been transferred to your wallet'
                      }
                    </p>
                  </div>
                ) : (
                  <>
                    {/* Listing Info */}
                    <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                      {activeTab === 'nfts' ? (
                        <>
                          <h3 className="font-bold text-lg mb-1">
                            {selectedListing.nft?.metadata?.name || `NFT #${selectedListing.nft?.tokenId}`}
                          </h3>
                          <p className="text-sm text-gray-600 mb-2">{selectedListing.nft?.collection?.name}</p>
                          <p className="text-2xl font-bold text-purple-600">{selectedListing.price} ETH</p>
                        </>
                      ) : (
                        <>
                          <h3 className="font-bold text-lg mb-1">{selectedListing.token?.name}</h3>
                          <p className="text-sm text-gray-600 mb-2">{selectedListing.token?.symbol}</p>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <p className="text-xs text-gray-500">Price per Token</p>
                              <p className="text-lg font-bold text-purple-600">{selectedListing.pricePerToken} ETH</p>
                            </div>
                            <div>
                              <p className="text-xs text-gray-500">Available</p>
                              <p className="text-lg font-bold text-gray-800">{selectedListing.amount}</p>
                            </div>
                          </div>
                        </>
                      )}
                    </div>

                    {/* Amount Input for Tokens */}
                    {activeTab === 'tokens' && (
                      <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Amount to Buy
                        </label>
                        <input
                          type="number"
                          min="1"
                          max={selectedListing.amount}
                          value={buyAmount}
                          onChange={(e) => setBuyAmount(parseInt(e.target.value) || 1)}
                          className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                        />
                        <p className="text-sm text-gray-600 mt-2">
                          Total: {(parseFloat(selectedListing.pricePerToken) * buyAmount).toFixed(4)} ETH
                        </p>
                      </div>
                    )}

                    {/* Wallet Selection */}
                    <div className="mb-6">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Select Wallet
                      </label>
                      {wallets.length === 0 ? (
                        <div className="text-center py-4 text-gray-600">
                          <p>No wallets found. Please create a wallet first.</p>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {wallets.map((wallet) => (
                            <div
                              key={wallet.id}
                              onClick={() => setSelectedWallet(wallet.id)}
                              className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                                selectedWallet === wallet.id
                                  ? 'border-purple-600 bg-purple-50'
                                  : 'border-gray-300 hover:border-purple-400'
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <Wallet size={20} className="text-purple-600" />
                                  <div>
                                    <p className="font-medium text-sm">
                                      {wallet.address.slice(0, 6)}...{wallet.address.slice(-4)}
                                    </p>
                                    <p className="text-xs text-gray-500">{wallet.blockchain}</p>
                                  </div>
                                </div>
                                {selectedWallet === wallet.id && (
                                  <CheckCircle size={20} className="text-purple-600" />
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Error Message */}
                    {buyError && (
                      <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
                        <AlertCircle size={20} className="text-red-600 flex-shrink-0 mt-0.5" />
                        <p className="text-sm text-red-600">{buyError}</p>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex gap-3">
                      <Button
                        onClick={() => setShowBuyModal(false)}
                        variant="outline"
                        className="flex-1"
                        disabled={buying}
                      >
                        Cancel
                      </Button>
                      <Button
                        onClick={activeTab === 'nfts' ? handleBuyNFT : handleBuyTokens}
                        className="flex-1 bg-purple-600 hover:bg-purple-700"
                        disabled={buying || wallets.length === 0}
                      >
                        {buying ? 'Processing...' : 'Confirm Purchase'}
                      </Button>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

export default MarketplacePage;
