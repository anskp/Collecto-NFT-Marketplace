import { useState, useEffect } from 'react';
import DashboardLayout from '../components/Layout/DashboardLayout';
import { useAuth } from '../contexts/AuthContext';
import { 
  Video,
  Image as ImageIcon,
  Smile,
  MoreHorizontal,
  ThumbsUp,
  MessageCircle,
  Share2,
  Globe,
  TrendingUp,
  Sparkles,
  Eye,
  ShoppingCart,
  Heart
} from 'lucide-react';

function HomePage() {
  const { user } = useAuth();
  const [feeds, setFeeds] = useState([]);
  const [trendingNFTs, setTrendingNFTs] = useState([]);

  useEffect(() => {
    fetchFeeds();
    fetchTrendingNFTs();
  }, []);

  const fetchFeeds = async () => {
    // Mock data - replace with actual API call
    setFeeds([
      {
        id: 1,
        author: 'CryptoArtist',
        username: 'cryptoartist',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=cryptoartist',
        time: '2h ago',
        content: 'Just dropped my new NFT collection "Cyber Warriors"! 🚀 Each piece is unique with hand-crafted traits. Check them out on the marketplace! 🎨✨',
        image: 'https://picsum.photos/seed/nft-post1/800/600',
        likes: 342,
        comments: 67,
        shares: 23,
        isNFTPost: true,
        nftPrice: '2.5 ETH'
      },
      {
        id: 2,
        author: 'NFTCollector',
        username: 'nftcollector',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=nftcollector',
        time: '4h ago',
        content: 'Amazing community here! Just bought my 10th NFT from this marketplace. The quality is outstanding! 🔥',
        likes: 189,
        comments: 32,
        shares: 8
      },
      {
        id: 3,
        author: 'DigitalCreator',
        username: 'digitalcreator',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=digitalcreator',
        time: '6h ago',
        content: 'New limited edition drop! "Space Explorers" collection - Only 100 pieces available. Minting now! 🌟',
        image: 'https://picsum.photos/seed/nft-post2/800/600',
        likes: 567,
        comments: 94,
        shares: 45,
        isNFTPost: true,
        nftPrice: '3.8 ETH'
      },
      {
        id: 4,
        author: 'MetaverseBuilder',
        username: 'metaversebuilder',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=metaversebuilder',
        time: '8h ago',
        content: 'The NFT market is evolving so fast! Excited to see where this technology takes us. What\'s your favorite collection? 💎',
        likes: 234,
        comments: 56,
        shares: 12
      }
    ]);
  };

  const fetchTrendingNFTs = async () => {
    // Mock data - replace with actual API call
    setTrendingNFTs([
      {
        id: 1,
        name: 'Cyber Warrior #1234',
        collection: 'Cyber Warriors',
        image: 'https://api.dicebear.com/7.x/bottts/svg?seed=cyber1234',
        price: '2.5 ETH',
        rating: 4.8,
        views: 1234,
        likes: 456
      },
      {
        id: 2,
        name: 'Space Explorer #5678',
        collection: 'Space Explorers',
        image: 'https://api.dicebear.com/7.x/bottts/svg?seed=space5678',
        price: '3.2 ETH',
        rating: 4.9,
        views: 2345,
        likes: 678
      },
      {
        id: 3,
        name: 'Digital Warrior #9012',
        collection: 'Digital Warriors',
        image: 'https://api.dicebear.com/7.x/bottts/svg?seed=digital9012',
        price: '1.8 ETH',
        rating: 4.7,
        views: 987,
        likes: 234
      },
      {
        id: 4,
        name: 'Neon Dreams #3456',
        collection: 'Neon Collection',
        image: 'https://api.dicebear.com/7.x/bottts/svg?seed=neon3456',
        price: '4.1 ETH',
        rating: 5.0,
        views: 3456,
        likes: 890
      },
      {
        id: 5,
        name: 'Pixel Hero #7890',
        collection: 'Pixel Heroes',
        image: 'https://api.dicebear.com/7.x/bottts/svg?seed=pixel7890',
        price: '2.9 ETH',
        rating: 4.6,
        views: 1567,
        likes: 345
      },
      {
        id: 6,
        name: 'Quantum Beast #2468',
        collection: 'Quantum Beasts',
        image: 'https://api.dicebear.com/7.x/bottts/svg?seed=quantum2468',
        price: '5.5 ETH',
        rating: 4.9,
        views: 4567,
        likes: 1234
      }
    ]);
  };

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-[#F7F9FC] pt-14">
        <div className="w-full">
          
          {/* QUICK ACTIONS SECTION */}
          <div className="mb-8 px-4">
            <h2 className="text-xl font-bold text-[#1B1B24] mb-4">Quick Actions</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <a
                href="/create-collection"
                className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-6 text-white hover:shadow-xl transition-all hover:-translate-y-1 cursor-pointer"
              >
                <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center mb-3">
                  <ImageIcon size={24} />
                </div>
                <h3 className="font-bold text-lg mb-1">Create Collection</h3>
                <p className="text-sm text-white/80">Launch your NFT collection</p>
              </a>

              <a
                href="/mint-nft"
                className="bg-gradient-to-br from-pink-500 to-red-500 rounded-xl p-6 text-white hover:shadow-xl transition-all hover:-translate-y-1 cursor-pointer"
              >
                <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center mb-3">
                  <Sparkles size={24} />
                </div>
                <h3 className="font-bold text-lg mb-1">Mint NFT</h3>
                <p className="text-sm text-white/80">Create unique NFTs</p>
              </a>

              <a
                href="/create-token"
                className="bg-gradient-to-br from-yellow-500 to-orange-500 rounded-xl p-6 text-white hover:shadow-xl transition-all hover:-translate-y-1 cursor-pointer"
              >
                <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center mb-3">
                  <TrendingUp size={24} />
                </div>
                <h3 className="font-bold text-lg mb-1">Create RWA Token</h3>
                <p className="text-sm text-white/80">Tokenize real assets</p>
              </a>

              <a
                href="/marketplace/nfts"
                className="bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl p-6 text-white hover:shadow-xl transition-all hover:-translate-y-1 cursor-pointer"
              >
                <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center mb-3">
                  <ShoppingCart size={24} />
                </div>
                <h3 className="font-bold text-lg mb-1">NFT Marketplace</h3>
                <p className="text-sm text-white/80">Browse and buy NFTs</p>
              </a>

              <a
                href="/marketplace/tokens"
                className="bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl p-6 text-white hover:shadow-xl transition-all hover:-translate-y-1 cursor-pointer"
              >
                <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center mb-3">
                  <TrendingUp size={24} />
                </div>
                <h3 className="font-bold text-lg mb-1">Token Marketplace</h3>
                <p className="text-sm text-white/80">Trade RWA tokens</p>
              </a>
            </div>
          </div>

          {/* TRENDING NFTs SECTION */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-6 px-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-br from-[#FF2E2E] to-[#FF6B6B] rounded-lg flex items-center justify-center shadow">
                  <TrendingUp className="text-white" size={24} />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-[#1B1B24]">Trending NFTs</h2>
                  <p className="text-sm text-gray-500">Most popular NFTs right now</p>
                </div>
              </div>
              <a href="/marketplace" className="bg-gradient-to-r from-[#44C8F5] to-[#4E8BFF] text-white px-6 py-2 rounded-lg font-semibold hover:opacity-90 transition-opacity shadow">
                View All
              </a>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-4 px-4">
              {trendingNFTs.map((nft) => (
                <div key={nft.id} className="bg-[#F7F9FC] rounded-xl overflow-hidden cursor-pointer hover:shadow-xl transition-all hover:-translate-y-1 border border-gray-200">
                  <div className="relative">
                    <img src={nft.image} alt={nft.name} className="w-full h-40 object-cover bg-white" />
                    <div className="absolute top-2 right-2 bg-white/95 backdrop-blur-sm rounded-full px-2 py-1 flex items-center space-x-1 shadow">
                      <Eye size={12} className="text-[#1B1B24]" />
                      <span className="text-xs font-semibold text-[#1B1B24]">{nft.views}</span>
                    </div>
                    <button className="absolute top-2 left-2 bg-white/95 backdrop-blur-sm rounded-full p-1.5 hover:bg-[#FF2E2E] hover:text-white transition-colors shadow">
                      <Heart size={14} />
                    </button>
                  </div>
                  <div className="p-3">
                    <p className="text-xs text-gray-500 mb-1">{nft.collection}</p>
                    <h3 className="font-semibold text-sm text-[#1B1B24] truncate mb-2">{nft.name}</h3>
                    <div className="flex items-center justify-between">
                      <span className="text-[#44C8F5] font-bold text-sm">{nft.price}</span>
                      <div className="flex items-center space-x-1">
                        <Sparkles size={12} className="text-yellow-500" />
                        <span className="text-xs font-semibold text-[#1B1B24]">{nft.rating}</span>
                      </div>
                    </div>
                    <button className="w-full mt-2 bg-gradient-to-r from-[#44C8F5] to-[#4E8BFF] text-white py-1.5 rounded-lg text-xs font-semibold hover:opacity-90 transition-opacity flex items-center justify-center space-x-1">
                      <ShoppingCart size={12} />
                      <span>Buy Now</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* CREATE POST */}
          <div className="bg-white shadow-md p-4 mb-6 border-b border-gray-200">
            <div className="flex items-center space-x-3 pb-4 border-b border-gray-200">
              <div className="w-10 h-10 bg-gradient-to-br from-[#44C8F5] to-[#4E8BFF] rounded-full flex items-center justify-center shadow">
                {user?.profileImage ? (
                  <img src={`http://localhost:5000${user.profileImage}`} alt="Profile" className="w-full h-full object-cover rounded-full" />
                ) : (
                  <span className="text-white font-semibold text-sm">
                    {user?.username?.charAt(0).toUpperCase() || 'U'}
                  </span>
                )}
              </div>
              <div className="flex-grow bg-[#F7F9FC] rounded-full py-3 px-4 text-gray-500 cursor-pointer hover:bg-gray-200 border border-gray-200 transition-colors">
                What's on your mind, {user?.username}?
              </div>
            </div>
            <div className="flex justify-around pt-3">
              <button className="flex items-center space-x-2 text-[#1B1B24] font-semibold p-2 rounded-lg hover:bg-[#F7F9FC] flex-1 justify-center transition-colors">
                <Video className="h-6 w-6 text-[#FF2E2E]" />
                <span className="text-sm hidden md:inline">Live video</span>
              </button>
              <button className="flex items-center space-x-2 text-[#1B1B24] font-semibold p-2 rounded-lg hover:bg-[#F7F9FC] flex-1 justify-center transition-colors">
                <ImageIcon className="h-6 w-6 text-[#44C8F5]" />
                <span className="text-sm hidden md:inline">Photo/video</span>
              </button>
              <button className="flex items-center space-x-2 text-[#1B1B24] font-semibold p-2 rounded-lg hover:bg-[#F7F9FC] flex-1 justify-center transition-colors">
                <Smile className="h-6 w-6 text-yellow-500" />
                <span className="text-sm hidden md:inline">Feeling</span>
              </button>
            </div>
          </div>

          {/* COMMUNITY FEED */}
          <div className="mb-4 px-4">
            <h2 className="text-xl font-bold text-[#1B1B24] mb-4 flex items-center space-x-2">
              <Globe className="text-[#44C8F5]" size={24} />
              <span>Community Feed</span>
            </h2>
          </div>

          {/* POSTS FEED */}
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4 px-4 pb-6">
            {feeds.map((post) => (
              <div key={post.id} className="bg-white rounded-lg shadow-md border border-gray-200 hover:shadow-lg transition-shadow">
                {/* Post Header */}
                <div className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <img src={post.avatar} alt={post.author} className="w-12 h-12 rounded-full border-2 border-[#44C8F5] shadow" />
                      <div>
                        <div className="text-[#1B1B24] font-semibold">{post.author}</div>
                        <div className="text-gray-500 text-xs flex items-center space-x-1">
                          <span>@{post.username}</span>
                          <span>·</span>
                          <span>{post.time}</span>
                          <span>·</span>
                          <Globe size={12} />
                        </div>
                      </div>
                    </div>
                    <button className="text-gray-500 hover:bg-[#F7F9FC] p-2 rounded-full transition-colors">
                      <MoreHorizontal size={20} />
                    </button>
                  </div>
                  
                  <p className="text-[#1B1B24] mb-3 leading-relaxed">{post.content}</p>
                  
                  {post.isNFTPost && (
                    <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-[#44C8F5] to-[#4E8BFF] text-white px-3 py-1 rounded-full text-sm font-semibold mb-3">
                      <Sparkles size={14} />
                      <span>NFT: {post.nftPrice}</span>
                    </div>
                  )}
                </div>

                {/* Post Image */}
                {post.image && (
                  <div className="relative">
                    <img src={post.image} alt="Post" className="w-full max-h-[500px] object-cover border-t border-b border-gray-200" />
                    {post.isNFTPost && (
                      <button className="absolute bottom-4 right-4 bg-white/95 backdrop-blur-sm text-[#1B1B24] px-4 py-2 rounded-lg font-semibold hover:bg-white transition-colors shadow-lg flex items-center space-x-2">
                        <ShoppingCart size={18} />
                        <span>View NFT</span>
                      </button>
                    )}
                  </div>
                )}

                {/* Post Stats */}
                <div className="px-4 py-3 flex items-center justify-between text-gray-500 text-sm border-b border-gray-200">
                  <div className="flex items-center space-x-2">
                    <div className="flex -space-x-1">
                      <div className="w-5 h-5 bg-[#44C8F5] rounded-full flex items-center justify-center border border-white">
                        <ThumbsUp size={10} className="text-white" />
                      </div>
                      <div className="w-5 h-5 bg-[#FF2E2E] rounded-full flex items-center justify-center border border-white">
                        <Heart size={10} className="text-white" />
                      </div>
                    </div>
                    <span className="font-semibold">{post.likes}</span>
                  </div>
                  <div className="flex items-center space-x-4">
                    <span className="hover:underline cursor-pointer">{post.comments} comments</span>
                    <span className="hover:underline cursor-pointer">{post.shares} shares</span>
                  </div>
                </div>

                {/* Post Actions */}
                <div className="px-4 py-2 flex justify-around">
                  <button className="flex items-center space-x-2 text-gray-600 hover:bg-[#F7F9FC] px-6 py-2 rounded-lg flex-1 justify-center transition-colors hover:text-[#44C8F5]">
                    <ThumbsUp size={20} />
                    <span className="font-semibold text-sm">Like</span>
                  </button>
                  <button className="flex items-center space-x-2 text-gray-600 hover:bg-[#F7F9FC] px-6 py-2 rounded-lg flex-1 justify-center transition-colors hover:text-[#44C8F5]">
                    <MessageCircle size={20} />
                    <span className="font-semibold text-sm">Comment</span>
                  </button>
                  <button className="flex items-center space-x-2 text-gray-600 hover:bg-[#F7F9FC] px-6 py-2 rounded-lg flex-1 justify-center transition-colors hover:text-[#44C8F5]">
                    <Share2 size={20} />
                    <span className="font-semibold text-sm">Share</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default HomePage;
