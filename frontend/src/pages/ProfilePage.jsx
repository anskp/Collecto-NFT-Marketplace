import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/Layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { useAuth } from '../contexts/AuthContext';
import { Camera, MapPin, Calendar, Edit, Image as ImageIcon, Coins, Package } from 'lucide-react';
import CharacterPreview from '../components/CharacterPreview/CharacterPreview';

function ProfilePage() {
  const { username } = useParams();
  const { user: currentUser } = useAuth();
  const navigate = useNavigate();
  const [isOwnProfile, setIsOwnProfile] = useState(false);
  const [profileData, setProfileData] = useState({
    username: username || currentUser?.username,
    email: 'user@example.com',
    bio: 'NFT enthusiast and digital artist 🎨',
    location: 'New York, USA',
    joinedDate: 'January 2024',
    profileImage: null,
    coverImage: null,
    stats: {
      verses: 0,
      followers: 0,
      following: 0,
      nfts: 0
    }
  });

  const [activeTab, setActiveTab] = useState('nfts');
  const [collections, setCollections] = useState([]);
  const [tokens, setTokens] = useState([]);
  const [nfts, setNfts] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setIsOwnProfile(!username || username === currentUser?.username);
    fetchProfile();
    fetchCollections();
    fetchTokens();
    fetchNFTs();
  }, [username, currentUser]);

  const fetchProfile = async () => {
    try {
      const profileUsername = username || currentUser?.username;
      const response = await fetch(`http://localhost:5000/api/v1/profiles/${profileUsername}`, {
        headers: {
          'Authorization': `Bearer ${currentUser.token || localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });

      const result = await response.json();
      if (result.success) {
        setProfileData({
          id: result.data.id,
          username: result.data.username,
          email: result.data.email,
          bio: result.data.bio || 'NFT enthusiast and digital artist 🎨',
          location: result.data.location || 'New York, USA',
          joinedDate: new Date(result.data.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
          profileImage: result.data.profileImage,
          coverImage: result.data.coverImage,
          stats: result.data.stats
        });
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  };

  const handleProfileImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('profileImage', file);

    try {
      const response = await fetch('http://localhost:5000/api/v1/profiles/profile-image', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${currentUser.token || localStorage.getItem('token')}`
        },
        body: formData
      });

      const result = await response.json();
      if (result.success) {
        setProfileData({ ...profileData, profileImage: result.data.profileImage });
        alert('Profile image updated successfully!');
      } else {
        alert('Failed to upload profile image');
      }
    } catch (error) {
      console.error('Error uploading profile image:', error);
      alert('Failed to upload profile image');
    }
  };

  const handleCoverImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('coverImage', file);

    try {
      const response = await fetch('http://localhost:5000/api/v1/profiles/cover-image', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${currentUser.token || localStorage.getItem('token')}`
        },
        body: formData
      });

      const result = await response.json();
      if (result.success) {
        setProfileData({ ...profileData, coverImage: result.data.coverImage });
        alert('Cover image updated successfully!');
      } else {
        alert('Failed to upload cover image');
      }
    } catch (error) {
      console.error('Error uploading cover image:', error);
      alert('Failed to upload cover image');
    }
  };



  const fetchCollections = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:5000/api/v1/collections/my-collections', {
        headers: {
          'Authorization': `Bearer ${currentUser.token || localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });
      const result = await response.json();
      if (result.success) {
        setCollections(result.data);
      }
    } catch (error) {
      console.error('Error fetching collections:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTokens = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/v1/tokens/my-tokens', {
        headers: {
          'Authorization': `Bearer ${currentUser.token || localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });
      const result = await response.json();
      if (result.success) {
        setTokens(result.data);
      }
    } catch (error) {
      console.error('Error fetching tokens:', error);
    }
  };

  const fetchNFTs = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/v1/nfts/my-nfts', {
        headers: {
          'Authorization': `Bearer ${currentUser.token || localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });
      const result = await response.json();
      if (result.success) {
        setNfts(result.data);
      }
    } catch (error) {
      console.error('Error fetching NFTs:', error);
    }
  };



  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        {/* Cover Image */}
        <Card className="mb-6 overflow-hidden">
          <div className="relative">
            <div 
              className="h-48 bg-gradient-to-r from-purple-400 to-pink-400"
              style={profileData.coverImage ? { 
                backgroundImage: `url(http://localhost:5000${profileData.coverImage})`, 
                backgroundSize: 'cover',
                backgroundPosition: 'center'
              } : {}}
            >
              {isOwnProfile && (
                <label className="absolute top-4 right-4 cursor-pointer">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleCoverImageUpload}
                    className="hidden"
                  />
                  <Button size="sm" variant="outline" className="bg-white">
                    <Camera size={16} className="mr-2" />
                    Edit Cover
                  </Button>
                </label>
              )}
            </div>

            {/* Profile Image */}
            <div className="absolute -bottom-16 left-8">
              <div className="relative">
                <div className="w-32 h-32 rounded-full border-4 border-white bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center text-white text-4xl font-bold overflow-hidden">
                  {profileData.profileImage ? (
                    <img src={`http://localhost:5000${profileData.profileImage}`} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    profileData.username?.charAt(0).toUpperCase()
                  )}
                </div>
                {isOwnProfile && (
                  <label className="absolute bottom-0 right-0 cursor-pointer">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleProfileImageUpload}
                      className="hidden"
                    />
                    <div className="w-10 h-10 bg-purple-600 rounded-full flex items-center justify-center text-white hover:bg-purple-700">
                      <Camera size={18} />
                    </div>
                  </label>
                )}
              </div>
            </div>
          </div>

          <CardContent className="pt-20 pb-6">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-800">@{profileData.username}</h1>
                <p className="text-gray-600 mt-2">{profileData.bio}</p>
                <div className="flex items-center gap-4 mt-3 text-sm text-gray-500">
                  <span className="flex items-center gap-1">
                    <MapPin size={16} />
                    {profileData.location}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar size={16} />
                    Joined {profileData.joinedDate}
                  </span>
                </div>
              </div>
              {isOwnProfile && (
                <Button onClick={() => navigate('/account')}>
                  <Edit size={16} className="mr-2" />
                  Edit Profile
                </Button>
              )}
            </div>


          </CardContent>
        </Card>



        {/* Tabs */}
        <Card className="mb-6">
          <CardContent className="p-0">
            <div className="flex border-b">
              <button
                onClick={() => setActiveTab('nfts')}
                className={`flex-1 px-6 py-4 font-medium transition-colors flex items-center justify-center gap-2 ${
                  activeTab === 'nfts'
                    ? 'text-purple-600 border-b-2 border-purple-600 bg-purple-50'
                    : 'text-gray-600 hover:text-purple-600 hover:bg-gray-50'
                }`}
              >
                <ImageIcon size={20} />
                NFTs ({nfts.length})
              </button>
              <button
                onClick={() => setActiveTab('collections')}
                className={`flex-1 px-6 py-4 font-medium transition-colors flex items-center justify-center gap-2 ${
                  activeTab === 'collections'
                    ? 'text-purple-600 border-b-2 border-purple-600 bg-purple-50'
                    : 'text-gray-600 hover:text-purple-600 hover:bg-gray-50'
                }`}
              >
                <Package size={20} />
                Collections ({collections.length})
              </button>
              <button
                onClick={() => setActiveTab('tokens')}
                className={`flex-1 px-6 py-4 font-medium transition-colors flex items-center justify-center gap-2 ${
                  activeTab === 'tokens'
                    ? 'text-purple-600 border-b-2 border-purple-600 bg-purple-50'
                    : 'text-gray-600 hover:text-purple-600 hover:bg-gray-50'
                }`}
              >
                <Coins size={20} />
                Tokens ({tokens.length})
              </button>
            </div>
          </CardContent>
        </Card>

        {/* Tab Content */}
        {activeTab === 'nfts' && (
          <div>
            {loading ? (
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
                  {isOwnProfile && (
                    <Button onClick={() => navigate('/mint-nft')} className="bg-purple-600 hover:bg-purple-700">
                      Mint NFT
                    </Button>
                  )}
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {nfts.map((nft) => (
                  <Card key={nft.id} className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer">
                    <div className="aspect-square bg-white border-b">
                      {nft.metadata && nft.metadata.traits ? (
                        <CharacterPreview traits={nft.metadata.traits} />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-purple-100 to-pink-100">
                          <ImageIcon size={48} className="text-purple-400" />
                        </div>
                      )}
                    </div>
                    <CardContent className="p-4">
                      <h3 className="font-semibold text-gray-800 mb-1">
                        {nft.metadata?.name || `NFT #${nft.tokenId}`}
                      </h3>
                      <p className="text-sm text-gray-600 mb-2">
                        {nft.collection?.name || 'Unknown Collection'}
                      </p>
                      <div className="flex items-center justify-between">
                        <Badge variant="outline" className="text-xs">
                          Token #{nft.tokenId}
                        </Badge>
                        <span className="text-xs text-gray-500">
                          {nft.collection?.blockchain || 'ethereum'}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'collections' && (
          <div>
            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
                <p className="mt-4 text-gray-600">Loading collections...</p>
              </div>
            ) : collections.length === 0 ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <Package size={48} className="mx-auto text-gray-400 mb-4" />
                  <h3 className="text-xl font-semibold text-gray-800 mb-2">No Collections Yet</h3>
                  <p className="text-gray-600 mb-6">Create your first NFT collection!</p>
                  {isOwnProfile && (
                    <Button onClick={() => navigate('/create-collection')} className="bg-purple-600 hover:bg-purple-700">
                      Create Collection
                    </Button>
                  )}
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {collections.map((collection) => (
                  <Card key={collection.id} className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer">
                    <div className="h-32 bg-gradient-to-r from-purple-400 to-pink-400"></div>
                    <CardContent className="p-6">
                      <h3 className="text-xl font-bold text-gray-800 mb-2">{collection.name}</h3>
                      <p className="text-sm text-gray-600 mb-4">{collection.description || 'No description'}</p>
                      <div className="flex items-center justify-between text-sm">
                        <div>
                          <p className="text-gray-500">Items</p>
                          <p className="font-semibold text-gray-800">
                            {collection._count?.nfts || 0} / {collection.maxSupply}
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-500">Mint Price</p>
                          <p className="font-semibold text-gray-800">{collection.mintPrice} ETH</p>
                        </div>
                        <div>
                          <Badge variant="outline">{collection.symbol}</Badge>
                        </div>
                      </div>
                      <div className="mt-4 pt-4 border-t">
                        <p className="text-xs text-gray-500 truncate">
                          Contract: {collection.contractAddress}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'tokens' && (
          <div>
            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
                <p className="mt-4 text-gray-600">Loading tokens...</p>
              </div>
            ) : tokens.length === 0 ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <Coins size={48} className="mx-auto text-gray-400 mb-4" />
                  <h3 className="text-xl font-semibold text-gray-800 mb-2">No Tokens Yet</h3>
                  <p className="text-gray-600 mb-6">Create your first RWA token!</p>
                  {isOwnProfile && (
                    <Button onClick={() => navigate('/create-token')} className="bg-purple-600 hover:bg-purple-700">
                      Create Token
                    </Button>
                  )}
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {tokens.map((token) => (
                  <Card key={token.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="text-xl font-bold text-gray-800">{token.name}</h3>
                          <p className="text-sm text-gray-600">{token.symbol}</p>
                        </div>
                        <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 to-orange-400 rounded-full flex items-center justify-center">
                          <Coins size={24} className="text-white" />
                        </div>
                      </div>
                      <div className="space-y-3">
                        <div>
                          <p className="text-sm text-gray-500">Total Supply</p>
                          <p className="text-lg font-semibold text-gray-800">
                            {token.totalSupply?.toLocaleString() || 'N/A'}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Blockchain</p>
                          <Badge variant="outline">{token.blockchain || 'ethereum'}</Badge>
                        </div>
                        <div className="pt-3 border-t">
                          <p className="text-xs text-gray-500 truncate">
                            Contract: {token.contractAddress}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}


      </div>
    </DashboardLayout>
  );
}

export default ProfilePage;
