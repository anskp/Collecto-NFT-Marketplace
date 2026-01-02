import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/Layout/DashboardLayout';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { useAuth } from '../contexts/AuthContext';
import { Wallet as WalletIcon, TrendingUp, Package, Image as ImageIcon, Coins, Tag, X } from 'lucide-react';
import CharacterPreview from '../components/CharacterPreview/CharacterPreview';

function Portfolio() {
  const { getAuthHeaders } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('nfts');
  const [nfts, setNfts] = useState([]);
  const [tokens, setTokens] = useState([]);
  const [wallets, setWallets] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Listing modal state
  const [showListModal, setShowListModal] = useState(false);
  const [listingItem, setListingItem] = useState(null);
  const [listingType, setListingType] = useState('nft'); // 'nft' or 'token'
  const [listingPrice, setListingPrice] = useState('');
  const [listingAmount, setListingAmount] = useState('');
  const [selectedWallet, setSelectedWallet] = useState(null);
  const [isListing, setIsListing] = useState(false);

  useEffect(() => {
    fetchPortfolioData();
  }, []);

  const fetchPortfolioData = async () => {
    try {
      setLoading(true);
      const [nftsRes, tokensRes, walletsRes] = await Promise.all([
        fetch('http://localhost:5000/api/v1/nfts/my-nfts', { headers: getAuthHeaders() }),
        fetch('http://localhost:5000/api/v1/tokens/my-tokens', { headers: getAuthHeaders() }),
        fetch('http://localhost:5000/api/v1/wallets', { headers: getAuthHeaders() })
      ]);

      const [nftsData, tokensData, walletsData] = await Promise.all([
        nftsRes.json(),
        tokensRes.json(),
        walletsRes.json()
      ]);

      if (nftsData.success) setNfts(nftsData.data);
      if (tokensData.success) setTokens(tokensData.data);
      if (walletsData.success) {
        const ethWallets = walletsData.data.filter(w => w.blockchain === 'ethereum');
        setWallets(ethWallets);
        if (ethWallets.length > 0) setSelectedWallet(ethWallets[0].id);
      }
    } catch (error) {
      console.error('Error fetching portfolio:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleListNFT = (nft) => {
    setListingItem(nft);
    setListingType('nft');
    setListingPrice('');
    setShowListModal(true);
  };

  const handleListToken = (token) => {
    setListingItem(token);
    setListingType('token');
    setListingPrice('');
    setListingAmount('');
    setShowListModal(true);
  };

  const submitListing = async () => {
    if (!listingPrice || !selectedWallet) {
      alert('Please fill in all fields');
      return;
    }

    if (listingType === 'token' && !listingAmount) {
      alert('Please enter amount of tokens to list');
      return;
    }

    try {
      setIsListing(true);
      
      const endpoint = listingType === 'nft' 
        ? 'http://localhost:5000/api/v1/marketplace/list'
        : 'http://localhost:5000/api/v1/token-marketplace/list';

      const body = listingType === 'nft'
        ? { nftId: listingItem.id, price: listingPrice, walletId: selectedWallet }
        : { tokenId: listingItem.id, amount: listingAmount, pricePerToken: listingPrice, walletId: selectedWallet };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          ...getAuthHeaders(),
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
      });

      const data = await response.json();

      if (data.success) {
        alert(`${listingType === 'nft' ? 'NFT' : 'Tokens'} listed successfully!`);
        setShowListModal(false);
        fetchPortfolioData();
      } else {
        alert(data.message || 'Failed to list');
      }
    } catch (error) {
      console.error('Error listing:', error);
      alert('Failed to list. Please try again.');
    } finally {
      setIsListing(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">My Portfolio</h1>
          <p className="text-lg text-gray-600">
            Manage your NFTs and tokens
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-100 text-sm">Total NFTs</p>
                  <p className="text-3xl font-bold mt-1">{nfts.length}</p>
                </div>
                <ImageIcon size={40} className="text-purple-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-yellow-500 to-orange-500 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-yellow-100 text-sm">RWA Tokens</p>
                  <p className="text-3xl font-bold mt-1">{tokens.length}</p>
                </div>
                <Coins size={40} className="text-yellow-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-500 to-cyan-500 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100 text-sm">Wallets</p>
                  <p className="text-3xl font-bold mt-1">{wallets.length}</p>
                </div>
                <WalletIcon size={40} className="text-blue-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-500 to-emerald-500 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-100 text-sm">Total Assets</p>
                  <p className="text-3xl font-bold mt-1">{nfts.length + tokens.length}</p>
                </div>
                <Package size={40} className="text-green-200" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          <Button
            variant={activeTab === 'nfts' ? 'default' : 'outline'}
            onClick={() => setActiveTab('nfts')}
            className={activeTab === 'nfts' ? 'bg-purple-600' : ''}
          >
            <ImageIcon size={16} className="mr-2" />
            NFTs ({nfts.length})
          </Button>
          <Button
            variant={activeTab === 'tokens' ? 'default' : 'outline'}
            onClick={() => setActiveTab('tokens')}
            className={activeTab === 'tokens' ? 'bg-yellow-600' : ''}
          >
            <Coins size={16} className="mr-2" />
            Tokens ({tokens.length})
          </Button>
        </div>

        {/* NFTs Tab */}
        {activeTab === 'nfts' && (
          loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading NFTs...</p>
            </div>
          ) : nfts.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <ImageIcon size={48} className="mx-auto text-gray-400 mb-4" />
                <h3 className="text-xl font-semibold text-gray-800 mb-2">No NFTs Yet</h3>
                <p className="text-gray-600 mb-6">Start minting your first NFT!</p>
                <Button onClick={() => navigate('/mint-nft')} className="bg-purple-600 hover:bg-purple-700">
                  Mint NFT
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {nfts.map((nft) => (
                <Card key={nft.id} className="overflow-hidden hover:shadow-xl transition-shadow">
                  <div className="aspect-square bg-white border-b">
                    {nft.metadata?.traits ? (
                      <CharacterPreview traits={nft.metadata.traits} />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-purple-100 to-pink-100">
                        <ImageIcon size={48} className="text-purple-400" />
                      </div>
                    )}
                  </div>
                  <CardContent className="p-4">
                    <h3 className="font-bold text-lg mb-1">
                      {nft.metadata?.name || `NFT #${nft.tokenId}`}
                    </h3>
                    <p className="text-sm text-gray-600 mb-3">
                      {nft.collection?.name}
                    </p>
                    <Badge variant="outline" className="mb-3">
                      Token #{nft.tokenId}
                    </Badge>
                    <Button
                      onClick={() => handleListNFT(nft)}
                      className="w-full bg-purple-600 hover:bg-purple-700"
                    >
                      <Tag size={16} className="mr-2" />
                      List for Sale
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )
        )}

        {/* Tokens Tab */}
        {activeTab === 'tokens' && (
          loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading tokens...</p>
            </div>
          ) : tokens.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <Coins size={48} className="mx-auto text-gray-400 mb-4" />
                <h3 className="text-xl font-semibold text-gray-800 mb-2">No Tokens Yet</h3>
                <p className="text-gray-600 mb-6">Create your first RWA token!</p>
                <Button onClick={() => navigate('/create-token')} className="bg-yellow-600 hover:bg-yellow-700">
                  Create Token
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {tokens.map((token) => (
                <Card key={token.id} className="overflow-hidden hover:shadow-xl transition-shadow">
                  <div className="bg-gradient-to-br from-yellow-400 to-orange-500 p-6">
                    <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center mb-3">
                      <Coins size={32} className="text-white" />
                    </div>
                    <h3 className="text-2xl font-bold text-white">{token.name}</h3>
                    <p className="text-white/80">{token.symbol}</p>
                  </div>
                  <CardContent className="p-6">
                    {token.description && (
                      <p className="text-sm text-gray-600 mb-4 line-clamp-2">{token.description}</p>
                    )}
                    <div className="space-y-2 mb-4">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Total Supply:</span>
                        <span className="font-semibold">{parseInt(token.initialSupply).toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Blockchain:</span>
                        <Badge variant="outline">{token.blockchain}</Badge>
                      </div>
                    </div>
                    <Button
                      onClick={() => handleListToken(token)}
                      className="w-full bg-yellow-600 hover:bg-yellow-700"
                    >
                      <Tag size={16} className="mr-2" />
                      List for Sale
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )
        )}

        {/* Listing Modal */}
        {showListModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <Card className="w-full max-w-md">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-2xl font-bold">
                    List {listingType === 'nft' ? 'NFT' : 'Tokens'} for Sale
                  </h2>
                  <button onClick={() => setShowListModal(false)} className="text-gray-500 hover:text-gray-700">
                    <X size={24} />
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {listingType === 'nft' ? 'NFT' : 'Token'}
                    </label>
                    <p className="text-lg font-semibold">
                      {listingItem?.metadata?.name || listingItem?.name}
                    </p>
                  </div>

                  {listingType === 'token' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Amount to List *
                      </label>
                      <input
                        type="number"
                        value={listingAmount}
                        onChange={(e) => setListingAmount(e.target.value)}
                        placeholder="e.g., 1000"
                        min="1"
                        max={listingItem?.initialSupply}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        Available: {parseInt(listingItem?.initialSupply || 0).toLocaleString()} {listingItem?.symbol}
                      </p>
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {listingType === 'nft' ? 'Price (ETH)' : 'Price per Token (ETH)'} *
                    </label>
                    <input
                      type="number"
                      value={listingPrice}
                      onChange={(e) => setListingPrice(e.target.value)}
                      placeholder="e.g., 0.5"
                      step="0.001"
                      min="0"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Select Wallet *
                    </label>
                    <select
                      value={selectedWallet || ''}
                      onChange={(e) => setSelectedWallet(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    >
                      {wallets.map((wallet) => (
                        <option key={wallet.id} value={wallet.id}>
                          {wallet.address.slice(0, 6)}...{wallet.address.slice(-4)}
                        </option>
                      ))}
                    </select>
                  </div>

                  {listingType === 'token' && listingAmount && listingPrice && (
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <p className="text-sm text-gray-600">Total Value</p>
                      <p className="text-2xl font-bold text-yellow-600">
                        {(parseFloat(listingAmount) * parseFloat(listingPrice)).toFixed(4)} ETH
                      </p>
                    </div>
                  )}

                  <div className="flex gap-3 pt-4">
                    <Button
                      variant="outline"
                      onClick={() => setShowListModal(false)}
                      className="flex-1"
                      disabled={isListing}
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={submitListing}
                      className={`flex-1 ${listingType === 'nft' ? 'bg-purple-600 hover:bg-purple-700' : 'bg-yellow-600 hover:bg-yellow-700'}`}
                      disabled={isListing}
                    >
                      {isListing ? 'Listing...' : 'List for Sale'}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

export default Portfolio;
