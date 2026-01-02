const { prisma } = require('../config/database');
const { logger } = require('../utils/logger.util');
const factoryService = require('../services/factory.service');
const { decrypt } = require('../utils/encryption.util');

class NFTController {
  /**
   * Mint NFT into a collection (on-chain)
   */
  async mintNFT(req, res) {
    try {
      const userId = req.user.id;
      const { collectionId, name, description, traits, walletId } = req.body;

      // Validate input
      if (!collectionId || !name || !walletId) {
        return res.status(400).json({
          success: false,
          message: 'Missing required fields: collectionId, name, walletId'
        });
      }

      // Get collection
      const collection = await prisma.collection.findFirst({
        where: {
          id: collectionId,
          creatorId: userId
        }
      });

      if (!collection) {
        return res.status(404).json({
          success: false,
          message: 'Collection not found or you do not own it'
        });
      }

      // Get wallet
      const wallet = await prisma.wallet.findFirst({
        where: {
          id: walletId,
          userId,
          blockchain: 'ethereum'
        }
      });

      if (!wallet) {
        return res.status(404).json({
          success: false,
          message: 'Wallet not found'
        });
      }

      // Decrypt private key
      const privateKey = decrypt(wallet.encryptedKey);

      // Create metadata JSON
      const metadata = {
        name,
        description: description || '',
        traits: traits || {},
        image: `data:image/svg+xml;base64,${Buffer.from(generateSVG(traits)).toString('base64')}`
      };

      // Create token URI (you can upload to IPFS here instead)
      const tokenURI = `data:application/json;base64,${Buffer.from(JSON.stringify(metadata)).toString('base64')}`;

      // Mint NFT on blockchain
      const result = await factoryService.mintNFT({
        collectionAddress: collection.contractAddress,
        to: wallet.address,
        tokenURI,
        creatorPrivateKey: privateKey
      });

      // Save to database
      const nft = await prisma.nFT.create({
        data: {
          tokenId: result.tokenId,
          collectionId: collection.id,
          metadata: metadata,
          ownerId: userId,
          walletId: wallet.id
        }
      });

      logger.info('NFT minted successfully', {
        userId,
        nftId: nft.id,
        tokenId: result.tokenId,
        collectionAddress: collection.contractAddress
      });

      res.status(201).json({
        success: true,
        message: 'NFT minted successfully on blockchain',
        data: {
          ...nft,
          transactionHash: result.transactionHash
        }
      });
    } catch (error) {
      logger.error('NFT minting error', { error: error.message, stack: error.stack });
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to mint NFT'
      });
    }
  }

  /**
   * Get user NFTs
   */
  async getUserNFTs(req, res) {
    try {
      const userId = req.user.id;

      const nfts = await prisma.nFT.findMany({
        where: { ownerId: userId },
        include: {
          collection: {
            select: {
              name: true,
              symbol: true,
              contractAddress: true
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      });

      res.status(200).json({
        success: true,
        data: nfts
      });
    } catch (error) {
      logger.error('Get user NFTs error', { error: error.message });
      res.status(500).json({
        success: false,
        message: 'Failed to fetch NFTs'
      });
    }
  }

  /**
   * Get NFT by ID
   */
  async getNFT(req, res) {
    try {
      const { nftId } = req.params;

      const nft = await prisma.nFT.findUnique({
        where: { id: nftId },
        include: {
          collection: true,
          owner: {
            select: {
              id: true,
              username: true,
              profileImage: true
            }
          }
        }
      });

      if (!nft) {
        return res.status(404).json({
          success: false,
          message: 'NFT not found'
        });
      }

      res.status(200).json({
        success: true,
        data: nft
      });
    } catch (error) {
      logger.error('Get NFT error', { error: error.message });
      res.status(500).json({
        success: false,
        message: 'Failed to fetch NFT'
      });
    }
  }
}

/**
 * Generate SVG from traits matching CharacterPreview component
 */
function generateSVG(traits) {
  if (!traits) {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400">
      <rect width="400" height="400" fill="#b6e3f4"/>
      <text x="200" y="200" font-size="24" text-anchor="middle" fill="#1B1B24">NFT Character</text>
    </svg>`;
  }

  const bgColor = traits.backgroundColor?.[0] || 'b6e3f4';
  const skinColor = traits.skinColor?.[0] || 'fdbcb4';
  const hairColor = traits.hairColor?.[0] || '2c1b18';
  const eyeColor = traits.eyeColor?.[0] || '6e4c3b';
  const clothingColor = traits.clothingColor?.[0] || '4a90e2';
  
  const hairStyle = traits.hairStyle?.[0] || 'short';
  const eyeStyle = traits.eyeStyle?.[0] || 'normal';
  const mouthStyle = traits.mouthStyle?.[0] || 'smile';
  const accessory = traits.accessory?.[0] || 'none';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
    <!-- Background -->
    <rect width="400" height="400" fill="#${bgColor}"/>
    
    <!-- Body -->
    <ellipse cx="200" cy="280" rx="80" ry="100" fill="#${clothingColor}"/>
    
    <!-- Head -->
    <circle cx="200" cy="180" r="70" fill="#${skinColor}"/>
    
    <!-- Hair -->
    ${hairStyle === 'short' ? `
      <ellipse cx="200" cy="140" rx="75" ry="40" fill="#${hairColor}"/>
    ` : hairStyle === 'long' ? `
      <ellipse cx="200" cy="140" rx="75" ry="40" fill="#${hairColor}"/>
      <rect x="125" y="160" width="150" height="60" fill="#${hairColor}" rx="20"/>
    ` : hairStyle === 'bald' ? '' : `
      <path d="M 140 150 Q 200 120 260 150" fill="#${hairColor}"/>
    `}
    
    <!-- Eyes -->
    ${eyeStyle === 'normal' ? `
      <circle cx="175" cy="175" r="8" fill="#${eyeColor}"/>
      <circle cx="225" cy="175" r="8" fill="#${eyeColor}"/>
      <circle cx="177" cy="173" r="3" fill="white"/>
      <circle cx="227" cy="173" r="3" fill="white"/>
    ` : eyeStyle === 'closed' ? `
      <line x1="167" y1="175" x2="183" y2="175" stroke="#${eyeColor}" stroke-width="3" stroke-linecap="round"/>
      <line x1="217" y1="175" x2="233" y2="175" stroke="#${eyeColor}" stroke-width="3" stroke-linecap="round"/>
    ` : `
      <circle cx="175" cy="175" r="10" fill="#${eyeColor}"/>
      <circle cx="225" cy="175" r="10" fill="#${eyeColor}"/>
      <circle cx="175" cy="175" r="5" fill="black"/>
      <circle cx="225" cy="175" r="5" fill="black"/>
    `}
    
    <!-- Mouth -->
    ${mouthStyle === 'smile' ? `
      <path d="M 175 200 Q 200 215 225 200" stroke="#2c1b18" stroke-width="3" fill="none" stroke-linecap="round"/>
    ` : mouthStyle === 'frown' ? `
      <path d="M 175 210 Q 200 195 225 210" stroke="#2c1b18" stroke-width="3" fill="none" stroke-linecap="round"/>
    ` : `
      <line x1="175" y1="205" x2="225" y2="205" stroke="#2c1b18" stroke-width="3" stroke-linecap="round"/>
    `}
    
    <!-- Accessory -->
    ${accessory === 'glasses' ? `
      <rect x="160" y="165" width="30" height="20" fill="none" stroke="#2c1b18" stroke-width="2" rx="5"/>
      <rect x="210" y="165" width="30" height="20" fill="none" stroke="#2c1b18" stroke-width="2" rx="5"/>
      <line x1="190" y1="175" x2="210" y2="175" stroke="#2c1b18" stroke-width="2"/>
    ` : accessory === 'hat' ? `
      <ellipse cx="200" cy="120" rx="60" ry="15" fill="#2c1b18"/>
      <rect x="170" y="100" width="60" height="20" fill="#2c1b18" rx="5"/>
    ` : ''}
  </svg>`;
}

module.exports = new NFTController();
