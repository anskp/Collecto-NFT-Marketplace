import { useState, useEffect } from 'react';
import DashboardLayout from '../components/Layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Coins, Sparkles, Hash, FileText, Building2, Gem, Landmark, TrendingUp, Wallet as WalletIcon, Home, Car, Plane, Ship, Upload, Check } from 'lucide-react';

function CreateToken() {
  const { getAuthHeaders } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [wallets, setWallets] = useState([]);
  const [selectedWallet, setSelectedWallet] = useState(null);
  const [loadingWallets, setLoadingWallets] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [tokenData, setTokenData] = useState({
    name: '',
    symbol: '',
    initialSupply: '',
    description: '',
    icon: 'coins', // default icon
    customIcon: null // for uploaded SVG
  });

  const iconOptions = [
    { id: 'coins', icon: Coins, label: 'Coins', color: '#FFD700' },
    { id: 'building', icon: Building2, label: 'Real Estate', color: '#4A90E2' },
    { id: 'gem', icon: Gem, label: 'Precious Gems', color: '#9B59B6' },
    { id: 'landmark', icon: Landmark, label: 'Landmark', color: '#E74C3C' },
    { id: 'trending', icon: TrendingUp, label: 'Investment', color: '#27AE60' },
    { id: 'wallet', icon: WalletIcon, label: 'Finance', color: '#F39C12' },
    { id: 'home', icon: Home, label: 'Property', color: '#3498DB' },
    { id: 'car', icon: Car, label: 'Vehicle', color: '#E67E22' },
    { id: 'plane', icon: Plane, label: 'Aviation', color: '#1ABC9C' },
    { id: 'ship', icon: Ship, label: 'Maritime', color: '#2C3E50' },
  ];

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
    setTokenData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleIconSelect = (iconId) => {
    setTokenData(prev => ({
      ...prev,
      icon: iconId,
      customIcon: null // clear custom icon when selecting preset
    }));
  };

  const handleCustomIconUpload = (e) => {
    const file = e.target.files[0];
    if (file && file.type === 'image/svg+xml') {
      const reader = new FileReader();
      reader.onload = (event) => {
        setTokenData(prev => ({
          ...prev,
          customIcon: event.target.result,
          icon: 'custom'
        }));
      };
      reader.readAsDataURL(file);
    } else {
      alert('Please upload an SVG file');
    }
  };

  const handleCreateToken = async () => {
    if (!selectedWallet) {
      alert('Please select a wallet');
      return;
    }

    setIsCreating(true);
    try {
      const response = await fetch('http://localhost:5000/api/v1/tokens', {
        method: 'POST',
        headers: {
          ...getAuthHeaders(),
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: tokenData.name,
          symbol: tokenData.symbol,
          initialSupply: tokenData.initialSupply,
          description: tokenData.description,
          icon: tokenData.icon,
          customIcon: tokenData.customIcon,
          walletId: selectedWallet.id
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to create token');
      }

      alert('Token created successfully!');
      navigate('/portfolio');
    } catch (error) {
      console.error('Create token error:', error);
      alert(error.message || 'Failed to create token');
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
              <Coins className="text-[#FF2E2E]" size={40} />
              Create RWA Token
            </h1>
            <p className="text-lg text-gray-600">
              Deploy your own ERC-20 token for Real World Assets
            </p>
          </div>

          {/* Progress Steps */}
          <div className="flex items-center justify-center mb-8">
            <div className="flex items-center gap-4">
              <div className={`flex items-center justify-center w-10 h-10 rounded-full ${step >= 1 ? 'bg-[#FF2E2E] text-white' : 'bg-gray-300'}`}>
                1
              </div>
              <div className={`w-20 h-1 ${step >= 2 ? 'bg-[#FF2E2E]' : 'bg-gray-300'}`}></div>
              <div className={`flex items-center justify-center w-10 h-10 rounded-full ${step >= 2 ? 'bg-[#FF2E2E] text-white' : 'bg-gray-300'}`}>
                2
              </div>
            </div>
          </div>

          {/* Step 1: Select Wallet */}
          {step === 1 && (
            <Card>
              <CardHeader>
                <CardTitle>Select Wallet</CardTitle>
                <p className="text-sm text-gray-600 mt-2">Choose which wallet will own this token</p>
              </CardHeader>
              <CardContent>
                {loadingWallets ? (
                  <div className="text-center py-12">
                    <div className="animate-spin w-12 h-12 border-4 border-[#FF2E2E] border-t-transparent rounded-full mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading wallets...</p>
                  </div>
                ) : wallets.length === 0 ? (
                  <div className="text-center py-12">
                    <Sparkles size={48} className="text-gray-400 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-800 mb-2">No Ethereum Wallets Found</h3>
                    <p className="text-gray-600 mb-6">You need an Ethereum wallet to create tokens</p>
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
                              ? 'border-[#FF2E2E] bg-red-50'
                              : 'border-gray-200 hover:border-[#FF2E2E]'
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
                              <div className="w-8 h-8 bg-[#FF2E2E] rounded-full flex items-center justify-center ml-4">
                                <span className="text-white text-lg">✓</span>
                              </div>
                            )}
                          </div>
                        </button>
                      ))}
                    </div>

                    <Button
                      className="w-full mt-6 bg-[#FF2E2E] hover:bg-[#E52020]"
                      onClick={() => setStep(2)}
                      disabled={!selectedWallet}
                    >
                      Next: Token Details
                    </Button>
                  </>
                )}
              </CardContent>
            </Card>
          )}

          {/* Step 2: Token Details */}
          {step === 2 && (
            <Card>
              <CardHeader>
                <CardTitle>Token Details</CardTitle>
                <p className="text-sm text-gray-600 mt-2">Provide information about your RWA token</p>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {/* Name */}
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                      <FileText size={18} className="text-[#FF2E2E]" />
                      Token Name *
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={tokenData.name}
                      onChange={handleInputChange}
                      placeholder="e.g., Real Estate Token"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF2E2E]"
                      required
                    />
                  </div>

                  {/* Symbol */}
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                      <Hash size={18} className="text-[#FF2E2E]" />
                      Symbol *
                    </label>
                    <input
                      type="text"
                      name="symbol"
                      value={tokenData.symbol}
                      onChange={handleInputChange}
                      placeholder="e.g., RET"
                      maxLength="5"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF2E2E] uppercase"
                      required
                    />
                    <p className="text-xs text-gray-500 mt-1">Usually 3-5 characters</p>
                  </div>

                  {/* Description */}
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                      <FileText size={18} className="text-[#FF2E2E]" />
                      Description
                    </label>
                    <textarea
                      name="description"
                      value={tokenData.description}
                      onChange={handleInputChange}
                      placeholder="Describe what this token represents..."
                      rows="3"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF2E2E] resize-none"
                    />
                  </div>

                  {/* Icon Selection */}
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-3">
                      <Sparkles size={18} className="text-[#FF2E2E]" />
                      Choose Icon *
                    </label>
                    <div className="grid grid-cols-5 gap-3 mb-4">
                      {iconOptions.map((option) => {
                        const IconComponent = option.icon;
                        return (
                          <button
                            key={option.id}
                            type="button"
                            onClick={() => handleIconSelect(option.id)}
                            className={`relative p-4 rounded-lg border-2 transition-all hover:scale-105 ${
                              tokenData.icon === option.id && !tokenData.customIcon
                                ? 'border-[#FF2E2E] bg-red-50'
                                : 'border-gray-200 hover:border-[#FF2E2E]'
                            }`}
                          >
                            <IconComponent size={32} style={{ color: option.color }} className="mx-auto mb-2" />
                            <p className="text-xs text-center text-gray-700">{option.label}</p>
                            {tokenData.icon === option.id && !tokenData.customIcon && (
                              <div className="absolute top-1 right-1 w-5 h-5 bg-[#FF2E2E] rounded-full flex items-center justify-center">
                                <Check size={12} className="text-white" />
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Custom Icon Upload */}
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 hover:border-[#FF2E2E] transition-colors">
                      <label className="cursor-pointer flex flex-col items-center">
                        <input
                          type="file"
                          accept=".svg"
                          onChange={handleCustomIconUpload}
                          className="hidden"
                        />
                        {tokenData.customIcon ? (
                          <div className="text-center">
                            <div className="w-16 h-16 mx-auto mb-2 flex items-center justify-center">
                              <img src={tokenData.customIcon} alt="Custom icon" className="max-w-full max-h-full" />
                            </div>
                            <p className="text-sm text-green-600 font-medium">Custom SVG Uploaded ✓</p>
                            <p className="text-xs text-gray-500 mt-1">Click to change</p>
                          </div>
                        ) : (
                          <div className="text-center">
                            <Upload size={32} className="text-gray-400 mx-auto mb-2" />
                            <p className="text-sm font-medium text-gray-700">Upload Custom SVG Icon</p>
                            <p className="text-xs text-gray-500 mt-1">Click to browse (SVG only)</p>
                          </div>
                        )}
                      </label>
                    </div>
                  </div>

                  {/* Initial Supply */}
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                      <Coins size={18} className="text-[#FF2E2E]" />
                      Initial Supply *
                    </label>
                    <input
                      type="number"
                      name="initialSupply"
                      value={tokenData.initialSupply}
                      onChange={handleInputChange}
                      placeholder="e.g., 1000000"
                      min="1"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF2E2E]"
                      required
                    />
                    <p className="text-xs text-gray-500 mt-1">Total number of tokens to mint (will be sent to your wallet)</p>
                  </div>

                  {/* Info Box */}
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <h4 className="font-semibold text-[#1B1B24] mb-2">📝 Important Information</h4>
                    <ul className="text-sm text-gray-700 space-y-1">
                      <li>• Token creation fee: 0.05 ETH</li>
                      <li>• All tokens will be minted to your wallet</li>
                      <li>• Token has 18 decimals (standard ERC-20)</li>
                      <li>• You will be the owner of the token contract</li>
                      <li>• Token details cannot be changed after creation</li>
                    </ul>
                  </div>

                  {/* Use Cases */}
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h4 className="font-semibold text-[#1B1B24] mb-2">💡 Use Cases for RWA Tokens</h4>
                    <ul className="text-sm text-gray-700 space-y-1">
                      <li>• Real Estate: Tokenize property ownership</li>
                      <li>• Commodities: Gold, silver, oil tokens</li>
                      <li>• Art & Collectibles: Fractional ownership</li>
                      <li>• Business Assets: Company shares, revenue tokens</li>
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
                      className="flex-1 bg-gradient-to-r from-[#FF2E2E] to-[#FF6B6B] hover:opacity-90"
                      onClick={handleCreateToken}
                      disabled={!tokenData.name || !tokenData.symbol || !tokenData.initialSupply || isCreating}
                    >
                      {isCreating ? 'Creating Token...' : 'Create Token'}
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

export default CreateToken;
