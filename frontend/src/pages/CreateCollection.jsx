import { useState, useEffect } from 'react';
import DashboardLayout from '../components/Layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Layers, Sparkles, DollarSign, Hash, Image as ImageIcon, FileText } from 'lucide-react';

function CreateCollection() {
  const { getAuthHeaders } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [wallets, setWallets] = useState([]);
  const [selectedWallet, setSelectedWallet] = useState(null);
  const [loadingWallets, setLoadingWallets] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [collectionData, setCollectionData] = useState({
    name: '',
    symbol: '',
    description: '',
    maxSupply: '',
    mintPrice: ''
  });

  useEffect(() => {
    fetchWallets();
  }, []);

  const fetchWallets = async () => {
    setLoadingWallets(true);
    try {
      const response = await fetch('http://localhost:5000/api/v1/wallets', {
        headers: getAuthHeaders()
      });
      const data = await response.json();
      if (data.success && data.data) {
        const ethWallets = data.data.filter(w => w.blockchain === 'ethereum');
        setWallets(ethWallets);
      }
    } catch (error) {
      console.error('Error fetching wallets:', error);
    } finally {
      setLoadingWallets(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCollectionData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleCreateCollection = async () => {
    if (!selectedWallet) {
      alert('Please select a wallet');
      return;
    }

    setIsCreating(true);
    try {
      const response = await fetch('http://localhost:5000/api/v1/collections', {
        method: 'POST',
        headers: {
          ...getAuthHeaders(),
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...collectionData,
          walletId: selectedWallet.id
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to create collection');
      }

      alert('Collection created successfully!');
      navigate('/portfolio');
    } catch (error) {
      console.error('Create collection error:', error);
      alert(error.message || 'Failed to create collection');
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-[#F7F9FC] pt-14">
        <div className="max-w-4xl mx-auto px-4 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-[#1B1B24] mb-2 flex items-center gap-3">
              <Layers className="text-[#44C8F5]" size={40} />
              Create NFT Collection
            </h1>
            <p className="text-lg text-gray-600">
              Deploy your own ERC-721 NFT collection on the blockchain
            </p>
          </div>

          {/* Progress Steps */}
          <div className="flex items-center justify-center mb-8">
            <div className="flex items-center gap-4">
              <div className={`flex items-center justify-center w-10 h-10 rounded-full ${step >= 1 ? 'bg-[#44C8F5] text-white' : 'bg-gray-300'}`}>
                1
              </div>
              <div className={`w-20 h-1 ${step >= 2 ? 'bg-[#44C8F5]' : 'bg-gray-300'}`}></div>
              <div className={`flex items-center justify-center w-10 h-10 rounded-full ${step >= 2 ? 'bg-[#44C8F5] text-white' : 'bg-gray-300'}`}>
                2
              </div>
            </div>
          </div>

          {/* Step 1: Select Wallet */}
          {step === 1 && (
            <Card>
              <CardHeader>
                <CardTitle>Select Wallet</CardTitle>
                <p className="text-sm text-gray-600 mt-2">Choose which wallet will own this collection</p>
              </CardHeader>
              <CardContent>
                {loadingWallets ? (
                  <div className="text-center py-12">
                    <div className="animate-spin w-12 h-12 border-4 border-[#44C8F5] border-t-transparent rounded-full mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading wallets...</p>
                  </div>
                ) : wallets.length === 0 ? (
                  <div className="text-center py-12">
                    <Sparkles size={48} className="text-gray-400 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-800 mb-2">No Ethereum Wallets Found</h3>
                    <p className="text-gray-600 mb-6">You need an Ethereum wallet to create collections</p>
                    <Button onClick={() => navigate('/wallet')}>Go to Wallet Page</Button>
                  </div>
                ) : (
                  <>
                    <div className="space-y-3">
                      {wallets.map((wallet) => (
                        <button
                          key={wallet.id}
                          onClick={() => setSelectedWallet(wallet)}
                          className={`w-full p-4 rounded-lg border-2 transition-all text-left ${
                            selectedWallet?.id === wallet.id
                              ? 'border-[#44C8F5] bg-blue-50'
                              : 'border-gray-200 hover:border-[#44C8F5]'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <p className="font-semibold text-lg">Ethereum Wallet</p>
                                {wallet.isActive && (
                                  <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">Active</span>
                                )}
                              </div>
                              <p className="text-sm text-gray-600 font-mono break-all">{wallet.address}</p>
                            </div>
                            {selectedWallet?.id === wallet.id && (
                              <div className="w-8 h-8 bg-[#44C8F5] rounded-full flex items-center justify-center ml-4">
                                <span className="text-white text-lg">✓</span>
                              </div>
                            )}
                          </div>
                        </button>
                      ))}
                    </div>

                    <Button
                      className="w-full mt-6 bg-[#44C8F5] hover:bg-[#3AB8E5]"
                      onClick={() => setStep(2)}
                      disabled={!selectedWallet}
                    >
                      Next: Collection Details
                    </Button>
                  </>
                )}
              </CardContent>
            </Card>
          )}

          {/* Step 2: Collection Details */}
          {step === 2 && (
            <Card>
              <CardHeader>
                <CardTitle>Collection Details</CardTitle>
                <p className="text-sm text-gray-600 mt-2">Provide information about your NFT collection</p>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {/* Name */}
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                      <FileText size={18} className="text-[#44C8F5]" />
                      Collection Name *
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={collectionData.name}
                      onChange={handleInputChange}
                      placeholder="e.g., Awesome NFT Collection"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#44C8F5]"
                      required
                    />
                  </div>

                  {/* Symbol */}
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                      <Hash size={18} className="text-[#44C8F5]" />
                      Symbol *
                    </label>
                    <input
                      type="text"
                      name="symbol"
                      value={collectionData.symbol}
                      onChange={handleInputChange}
                      placeholder="e.g., ANFT"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#44C8F5]"
                      required
                    />
                  </div>

                  {/* Description */}
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                      <FileText size={18} className="text-[#44C8F5]" />
                      Description
                    </label>
                    <textarea
                      name="description"
                      value={collectionData.description}
                      onChange={handleInputChange}
                      placeholder="Describe your collection..."
                      rows={4}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#44C8F5]"
                    />
                  </div>



                  {/* Max Supply */}
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                      <Layers size={18} className="text-[#44C8F5]" />
                      Max Supply *
                    </label>
                    <input
                      type="number"
                      name="maxSupply"
                      value={collectionData.maxSupply}
                      onChange={handleInputChange}
                      placeholder="e.g., 10000"
                      min="1"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#44C8F5]"
                      required
                    />
                    <p className="text-xs text-gray-500 mt-1">Maximum number of NFTs that can be minted</p>
                  </div>

                  {/* Mint Price */}
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                      <DollarSign size={18} className="text-[#44C8F5]" />
                      Mint Price (ETH) *
                    </label>
                    <input
                      type="number"
                      name="mintPrice"
                      value={collectionData.mintPrice}
                      onChange={handleInputChange}
                      placeholder="e.g., 0.01"
                      step="0.001"
                      min="0"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#44C8F5]"
                      required
                    />
                    <p className="text-xs text-gray-500 mt-1">Price per NFT mint (you can mint for free as owner)</p>
                  </div>

                  {/* Info Box */}
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h4 className="font-semibold text-[#1B1B24] mb-2">📝 Important Information</h4>
                    <ul className="text-sm text-gray-700 space-y-1">
                      <li>• Collection creation fee: 0.01 ETH</li>
                      <li>• You will be the owner and can mint NFTs for free</li>
                      <li>• 5% royalty on secondary sales goes to you</li>
                      <li>• Collection details cannot be changed after creation</li>
                    </ul>
                  </div>

                  {/* Buttons */}
                  <div className="flex gap-4">
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={() => setStep(1)}
                      disabled={isCreating}
                    >
                      Back
                    </Button>
                    <Button
                      className="flex-1 bg-gradient-to-r from-[#44C8F5] to-[#4E8BFF] hover:opacity-90"
                      onClick={handleCreateCollection}
                      disabled={!collectionData.name || !collectionData.symbol || !collectionData.maxSupply || !collectionData.mintPrice || isCreating}
                    >
                      {isCreating ? 'Creating Collection...' : 'Create Collection'}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

export default CreateCollection;
