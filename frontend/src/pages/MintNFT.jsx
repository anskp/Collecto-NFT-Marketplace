import { useState, useEffect } from 'react';
import DashboardLayout from '../components/Layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { useAuth } from '../contexts/AuthContext';
import { Sparkles, Wand2, Palette, Eye, Smile, Glasses, X, User } from 'lucide-react';
import CharacterPreview from '../components/CharacterPreview/CharacterPreview';

function MintNFT() {
  const { getAuthHeaders } = useAuth();
  const [step, setStep] = useState(1);
  const [showTraitModal, setShowTraitModal] = useState(null);
  const [selectedWallet, setSelectedWallet] = useState(null);
  const [selectedCollection, setSelectedCollection] = useState(null);
  const [wallets, setWallets] = useState([]);
  const [collections, setCollections] = useState([]);
  const [loadingWallets, setLoadingWallets] = useState(true);
  const [loadingCollections, setLoadingCollections] = useState(false);
  const [nftData, setNftData] = useState({
    name: '',
    description: '',
    traits: {
      seed: Math.random().toString(),
      backgroundColor: ['b6e3f4'],
      backgroundType: ['solid'],
      eyebrows: ['variant01'],
      eyes: ['variant01'],
      features: [],
      glasses: [],
      hair: ['long01'],
      hairColor: ['0e0e0e'],
      mouth: ['variant01'],
      skinColor: ['ecad80']
    }
  });
  const [isLoading, setIsLoading] = useState(false);
  const [mintedNFT, setMintedNFT] = useState(null);

  // Fetch user wallets and collections on component mount
  useEffect(() => {
    fetchWallets();
    fetchCollections();
  }, []);

  const fetchWallets = async () => {
    setLoadingWallets(true);
    try {
      const response = await fetch('http://localhost:5000/api/v1/wallets', {
        headers: getAuthHeaders()
      });
      const data = await response.json();
      if (data.success && data.data) {
        setWallets(data.data);
      }
    } catch (error) {
      console.error('Error fetching wallets:', error);
    } finally {
      setLoadingWallets(false);
    }
  };

  const fetchCollections = async () => {
    setLoadingCollections(true);
    try {
      const response = await fetch('http://localhost:5000/api/v1/collections/my-collections', {
        headers: getAuthHeaders()
      });
      const data = await response.json();
      if (data.success && data.data) {
        setCollections(data.data);
      }
    } catch (error) {
      console.error('Error fetching collections:', error);
    } finally {
      setLoadingCollections(false);
    }
  };

  // DiceBear Adventurer trait options (from official docs)
  const traitOptions = {
    backgroundColor: {
      label: 'Background',
      icon: Palette,
      options: ['b6e3f4', 'c0aede', 'd1d4f9', 'ffd5dc', 'ffdfbf', '65c9ff']
    },
    backgroundType: {
      label: 'Background Type',
      icon: Palette,
      options: ['solid', 'gradientLinear']
    },
    skinColor: {
      label: 'Skin Color',
      icon: User,
      options: ['9e5622', '763900', 'ecad80', 'ffdbb4']
    },
    hair: {
      label: 'Hair Style',
      icon: Sparkles,
      options: ['long01', 'long02', 'long03', 'long04', 'long05', 'long06', 'long07', 'long08', 'long09', 'long10', 'short01', 'short02', 'short03', 'short04', 'short05']
    },
    hairColor: {
      label: 'Hair Color',
      icon: Palette,
      options: ['0e0e0e', '3eac2c', '6a4e35', '85c2c6', '796a45', 'ac6511', 'e16381']
    },
    eyebrows: {
      label: 'Eyebrows',
      icon: Eye,
      options: ['variant01', 'variant02', 'variant03', 'variant04', 'variant05', 'variant06', 'variant07', 'variant08', 'variant09', 'variant10']
    },
    eyes: {
      label: 'Eyes',
      icon: Eye,
      options: ['variant01', 'variant02', 'variant03', 'variant04', 'variant05', 'variant06', 'variant07', 'variant08', 'variant09', 'variant10']
    },
    mouth: {
      label: 'Mouth',
      icon: Smile,
      options: ['variant01', 'variant02', 'variant03', 'variant04', 'variant05', 'variant06', 'variant07', 'variant08', 'variant09', 'variant10']
    },
    glasses: {
      label: 'Glasses',
      icon: Glasses,
      options: ['none', 'variant01', 'variant02', 'variant03', 'variant04', 'variant05']
    },
    features: {
      label: 'Features',
      icon: Sparkles,
      options: ['none', 'birthmark', 'blush', 'freckles']
    }
  };

  const handleTraitChange = (category, value) => {
    setNftData({
      ...nftData,
      traits: {
        ...nftData.traits,
        [category]: value === 'none' ? [] : [value]
      }
    });
  };

  const randomizeTraits = () => {
    const randomTraits = { seed: Math.random().toString() };
    
    Object.keys(traitOptions).forEach(category => {
      const options = traitOptions[category].options;
      const randomValue = options[Math.floor(Math.random() * options.length)];
      randomTraits[category] = randomValue === 'none' ? [] : [randomValue];
    });
    
    setNftData({
      ...nftData,
      traits: randomTraits
    });
  };

  const handleMint = async () => {
    if (!selectedWallet) {
      alert('Please select a wallet first');
      return;
    }

    setIsLoading(true);
    try {
      // Call backend API to mint NFT
      const response = await fetch('http://localhost:5000/api/v1/nfts/mint', {
        method: 'POST',
        headers: {
          ...getAuthHeaders(),
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          collectionId: selectedCollection.id,
          name: nftData.name,
          description: nftData.description,
          traits: nftData.traits,
          walletId: selectedWallet.id
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to mint NFT');
      }

      setMintedNFT({
        id: data.data.id,
        name: data.data.name || nftData.name,
        description: data.data.description || nftData.description,
        traits: data.data.metadata?.traits || nftData.traits,
        tokenId: data.data.tokenId,
        transactionHash: data.data.transactionHash
      });
      
      setStep(5);
    } catch (error) {
      console.error('Minting error:', error);
      alert(error.message || 'Failed to mint NFT. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2 flex items-center gap-3">
            <Sparkles className="text-purple-600" size={40} />
            Mint Your NFT
          </h1>
          <p className="text-lg text-gray-600">
            Create your unique NFT character and mint it to the blockchain
          </p>
        </div>

        {/* Progress Steps */}
        <div className="flex items-center justify-center mb-8">
          <div className="flex items-center gap-4">
            <div className={`flex items-center justify-center w-10 h-10 rounded-full ${step >= 1 ? 'bg-purple-600 text-white' : 'bg-gray-300'}`}>
              1
            </div>
            <div className={`w-20 h-1 ${step >= 2 ? 'bg-purple-600' : 'bg-gray-300'}`}></div>
            <div className={`flex items-center justify-center w-10 h-10 rounded-full ${step >= 2 ? 'bg-purple-600 text-white' : 'bg-gray-300'}`}>
              2
            </div>
            <div className={`w-20 h-1 ${step >= 3 ? 'bg-purple-600' : 'bg-gray-300'}`}></div>
            <div className={`flex items-center justify-center w-10 h-10 rounded-full ${step >= 3 ? 'bg-purple-600 text-white' : 'bg-gray-300'}`}>
              3
            </div>
            <div className={`w-20 h-1 ${step >= 4 ? 'bg-purple-600' : 'bg-gray-300'}`}></div>
            <div className={`flex items-center justify-center w-10 h-10 rounded-full ${step >= 4 ? 'bg-purple-600 text-white' : 'bg-gray-300'}`}>
              4
            </div>
            <div className={`w-20 h-1 ${step >= 5 ? 'bg-purple-600' : 'bg-gray-300'}`}></div>
            <div className={`flex items-center justify-center w-10 h-10 rounded-full ${step >= 5 ? 'bg-purple-600 text-white' : 'bg-gray-300'}`}>
              5
            </div>
          </div>
        </div>

        {/* Step 1: Select Wallet */}
        {step === 1 && (
          <div className="max-w-3xl mx-auto">
            <Card>
              <CardHeader>
                <CardTitle>Select Wallet for Minting</CardTitle>
                <p className="text-sm text-gray-600 mt-2">Choose which wallet you want to use to mint your NFT</p>
              </CardHeader>
              <CardContent>
                {loadingWallets ? (
                  <div className="text-center py-12">
                    <div className="animate-spin w-12 h-12 border-4 border-purple-600 border-t-transparent rounded-full mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading your wallets...</p>
                  </div>
                ) : wallets.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Sparkles size={40} className="text-gray-400" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-800 mb-2">No Wallets Found</h3>
                    <p className="text-gray-600 mb-6">
                      You need to have a wallet to mint NFTs. Wallets are automatically created when you register.
                    </p>
                    <Button
                      className="bg-purple-600 hover:bg-purple-700"
                      onClick={() => window.location.href = '/wallet'}
                    >
                      Go to Wallet Page
                    </Button>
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
                              ? 'border-purple-600 bg-purple-50'
                              : 'border-gray-200 hover:border-purple-300'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <p className="font-semibold text-lg capitalize">{wallet.blockchain} Wallet</p>
                                {wallet.isActive && (
                                  <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">Active</span>
                                )}
                              </div>
                              <p className="text-sm text-gray-600 font-mono break-all">{wallet.address}</p>
                            </div>
                            {selectedWallet?.id === wallet.id && (
                              <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center ml-4 flex-shrink-0">
                                <span className="text-white text-lg">✓</span>
                              </div>
                            )}
                          </div>
                        </button>
                      ))}
                    </div>

                    <Button
                      className="w-full mt-6 bg-purple-600 hover:bg-purple-700"
                      onClick={() => setStep(2)}
                      disabled={!selectedWallet}
                    >
                      Next: Design Character
                    </Button>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* Step 2: Design Character */}
        {step === 2 && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Preview - Takes 2 columns */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Preview</CardTitle>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={randomizeTraits}
                    >
                      <Wand2 size={16} className="mr-2" />
                      Randomize
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="aspect-square bg-white rounded-lg border-4 border-purple-200 overflow-hidden">
                    <CharacterPreview traits={nftData.traits} />
                  </div>
                  <div className="mt-4 text-center">
                    <p className="text-sm text-gray-600">
                      DiceBear Adventurer Style - Click traits on the right to customize
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Trait Icons - 1 column */}
            <div>
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Customize</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {Object.entries(traitOptions).map(([key, trait]) => {
                      const Icon = trait.icon;
                      const currentValue = nftData.traits[key];
                      const displayValue = Array.isArray(currentValue) && currentValue.length > 0 
                        ? currentValue[0] 
                        : 'none';
                      
                      return (
                        <button
                          key={key}
                          onClick={() => setShowTraitModal(key)}
                          className="w-full flex items-center gap-3 p-3 rounded-lg border-2 border-gray-200 hover:border-purple-400 hover:bg-purple-50 transition-all"
                        >
                          <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                            <Icon size={20} className="text-purple-600" />
                          </div>
                          <div className="flex-1 text-left">
                            <p className="font-semibold text-sm">{trait.label}</p>
                            <p className="text-xs text-gray-500 capitalize">
                              {displayValue}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex gap-4 mt-6">
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={() => setStep(1)}
                    >
                      Back
                    </Button>
                    <Button
                      className="flex-1 bg-purple-600 hover:bg-purple-700"
                      onClick={() => setStep(3)}
                    >
                      Next: Select Collection
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Trait Modal */}
            {showTraitModal && (
              <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
                <Card className="max-w-2xl w-full max-h-[80vh] overflow-y-auto">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>
                        Customize {traitOptions[showTraitModal].label}
                      </CardTitle>
                      <button
                        onClick={() => setShowTraitModal(null)}
                        className="p-2 hover:bg-gray-100 rounded-lg"
                      >
                        <X size={20} />
                      </button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-3 gap-3">
                      {traitOptions[showTraitModal].options.map((option) => {
                        const currentValue = nftData.traits[showTraitModal];
                        const isSelected = Array.isArray(currentValue) && currentValue.length > 0
                          ? currentValue[0] === option
                          : option === 'none';
                        
                        return (
                          <button
                            key={option}
                            onClick={() => {
                              handleTraitChange(showTraitModal, option);
                              setShowTraitModal(null);
                            }}
                            className={`
                              p-4 rounded-lg border-2 transition-all capitalize text-sm
                              ${isSelected
                                ? 'border-purple-600 bg-purple-50 text-purple-700 font-semibold'
                                : 'border-gray-200 hover:border-purple-300'
                              }
                            `}
                          >
                            {option.replace(/([A-Z])/g, ' $1').trim()}
                          </button>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        )}

        {/* Step 3: Select Collection */}
        {step === 3 && (
          <div className="max-w-3xl mx-auto">
            <Card>
              <CardHeader>
                <CardTitle>Select Collection</CardTitle>
                <p className="text-sm text-gray-600 mt-2">Choose which collection to mint this NFT into</p>
              </CardHeader>
              <CardContent>
                {loadingCollections ? (
                  <div className="text-center py-12">
                    <div className="animate-spin w-12 h-12 border-4 border-purple-600 border-t-transparent rounded-full mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading collections...</p>
                  </div>
                ) : collections.length === 0 ? (
                  <div className="text-center py-12">
                    <Sparkles size={48} className="text-gray-400 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-800 mb-2">No Collections Found</h3>
                    <p className="text-gray-600 mb-6">You need to create a collection first before minting NFTs</p>
                    <Button
                      className="bg-purple-600 hover:bg-purple-700"
                      onClick={() => window.location.href = '/create-collection'}
                    >
                      Create Collection
                    </Button>
                  </div>
                ) : (
                  <>
                    <div className="space-y-3">
                      {collections.map((collection) => (
                        <button
                          key={collection.id}
                          onClick={() => setSelectedCollection(collection)}
                          className={`w-full p-4 rounded-lg border-2 transition-all text-left ${
                            selectedCollection?.id === collection.id
                              ? 'border-purple-600 bg-purple-50'
                              : 'border-gray-200 hover:border-purple-300'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <p className="font-semibold text-lg">{collection.name}</p>
                                <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">{collection.symbol}</span>
                              </div>
                              <p className="text-sm text-gray-600">
                                {collection._count?.nfts || 0} / {collection.maxSupply} minted
                              </p>
                              <p className="text-xs text-gray-500 font-mono mt-1">{collection.contractAddress}</p>
                            </div>
                            {selectedCollection?.id === collection.id && (
                              <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center ml-4">
                                <span className="text-white text-lg">✓</span>
                              </div>
                            )}
                          </div>
                        </button>
                      ))}
                    </div>

                    <div className="flex gap-4 mt-6">
                      <Button
                        variant="outline"
                        className="flex-1"
                        onClick={() => setStep(2)}
                      >
                        Back
                      </Button>
                      <Button
                        className="flex-1 bg-purple-600 hover:bg-purple-700"
                        onClick={() => setStep(4)}
                        disabled={!selectedCollection}
                      >
                        Next: Add Details
                      </Button>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* Step 4: Add Details */}
        {step === 4 && (
          <div className="max-w-2xl mx-auto">
            <Card>
              <CardHeader>
                <CardTitle>NFT Details</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      NFT Name *
                    </label>
                    <input
                      type="text"
                      value={nftData.name}
                      onChange={(e) => setNftData({ ...nftData, name: e.target.value })}
                      placeholder="e.g., Cool Character #123"
                      className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Description
                    </label>
                    <textarea
                      value={nftData.description}
                      onChange={(e) => setNftData({ ...nftData, description: e.target.value })}
                      placeholder="Describe your NFT character..."
                      rows={4}
                      className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>

                  <div className="bg-purple-50 p-4 rounded-lg">
                    <h4 className="font-semibold text-purple-900 mb-2">Selected Traits:</h4>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      {Object.entries(nftData.traits).map(([key, value]) => (
                        <div key={key} className="flex justify-between">
                          <span className="text-gray-600 capitalize">{key}:</span>
                          <span className="font-semibold capitalize">{value}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={() => setStep(3)}
                    >
                      Back
                    </Button>
                    <Button
                      className="flex-1 bg-purple-600 hover:bg-purple-700"
                      onClick={handleMint}
                      disabled={!nftData.name || isLoading}
                    >
                      {isLoading ? 'Minting to Blockchain...' : 'Mint NFT'}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Step 5: Success */}
        {step === 5 && mintedNFT && (
          <div className="max-w-2xl mx-auto">
            <Card className="border-green-200 bg-green-50">
              <CardHeader>
                <CardTitle className="text-center text-green-600 flex items-center justify-center gap-2">
                  <Sparkles size={24} />
                  NFT Minted Successfully!
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="aspect-square bg-white rounded-lg border-4 border-green-200 overflow-hidden">
                    <CharacterPreview traits={mintedNFT.traits} />
                  </div>

                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-gray-600">NFT Name:</p>
                      <p className="font-semibold text-lg">{mintedNFT.name}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Token ID:</p>
                      <p className="font-mono text-sm">{mintedNFT.tokenId}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Transaction Hash:</p>
                      <p className="font-mono text-xs break-all">{mintedNFT.transactionHash}</p>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <Button
                      className="flex-1 bg-purple-600 hover:bg-purple-700"
                      onClick={() => window.location.href = '/portfolio'}
                    >
                      View in Portfolio
                    </Button>
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={() => {
                        setStep(1);
                        setSelectedWallet(null);
                        setSelectedCollection(null);
                        setNftData({
                          name: '',
                          description: '',
                          traits: {
                            seed: Math.random().toString(),
                            backgroundColor: ['b6e3f4'],
                            backgroundType: ['solid'],
                            eyebrows: ['variant01'],
                            eyes: ['variant01'],
                            features: [],
                            glasses: [],
                            hair: ['long01'],
                            hairColor: ['0e0e0e'],
                            mouth: ['variant01'],
                            skinColor: ['ecad80']
                          }
                        });
                        setMintedNFT(null);
                      }}
                    >
                      Mint Another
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

export default MintNFT;
