const { prisma } = require('../config/database');
const { logger } = require('../utils/logger.util');
const factoryService = require('../services/factory.service');
const { decrypt } = require('../utils/encryption.util');

class CollectionController {
  /**
   * Create a new NFT collection
   */
  async createCollection(req, res) {
    try {
      const userId = req.user.id;
      const { name, symbol, description, image, maxSupply, mintPrice, walletId } = req.body;

      // Validate input
      if (!name || !symbol || !maxSupply || !mintPrice || !walletId) {
        return res.status(400).json({
          success: false,
          message: 'Missing required fields'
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

      // Create collection on blockchain
      const result = await factoryService.createCollection({
        name,
        symbol,
        description: description || '',
        image: '', // Empty for now, NFTs will have their own SVG images
        maxSupply: parseInt(maxSupply),
        mintPrice,
        creatorPrivateKey: privateKey
      });

      // Save to database
      const collection = await prisma.collection.create({
        data: {
          name,
          symbol,
          description,
          image: null,
          contractAddress: result.collectionAddress,
          blockchain: 'ethereum',
          maxSupply: parseInt(maxSupply),
          mintPrice: mintPrice.toString(),
          creatorId: userId
        }
      });

      logger.info('Collection created', {
        userId,
        collectionId: collection.id,
        contractAddress: result.collectionAddress
      });

      res.status(201).json({
        success: true,
        message: 'Collection created successfully',
        data: {
          ...collection,
          transactionHash: result.transactionHash
        }
      });
    } catch (error) {
      logger.error('Create collection error', { error: error.message });
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to create collection'
      });
    }
  }

  /**
   * Get user's collections
   */
  async getUserCollections(req, res) {
    try {
      const userId = req.user.id;

      const collections = await prisma.collection.findMany({
        where: { creatorId: userId },
        include: {
          _count: {
            select: { nfts: true }
          }
        },
        orderBy: { createdAt: 'desc' }
      });

      res.status(200).json({
        success: true,
        data: collections
      });
    } catch (error) {
      logger.error('Get user collections error', { error: error.message });
      res.status(500).json({
        success: false,
        message: 'Failed to fetch collections'
      });
    }
  }

  /**
   * Get collection by ID
   */
  async getCollection(req, res) {
    try {
      const { collectionId } = req.params;

      const collection = await prisma.collection.findUnique({
        where: { id: collectionId },
        include: {
          creator: {
            select: {
              id: true,
              username: true,
              profileImage: true
            }
          },
          nfts: {
            take: 10,
            orderBy: { createdAt: 'desc' }
          },
          _count: {
            select: { nfts: true }
          }
        }
      });

      if (!collection) {
        return res.status(404).json({
          success: false,
          message: 'Collection not found'
        });
      }

      // Get blockchain info
      const blockchainInfo = await factoryService.getCollectionInfo(collection.contractAddress);

      res.status(200).json({
        success: true,
        data: {
          ...collection,
          blockchain: blockchainInfo
        }
      });
    } catch (error) {
      logger.error('Get collection error', { error: error.message });
      res.status(500).json({
        success: false,
        message: 'Failed to fetch collection'
      });
    }
  }

  /**
   * Get all collections (marketplace)
   */
  async getAllCollections(req, res) {
    try {
      const { page = 1, limit = 20 } = req.query;
      const skip = (page - 1) * limit;

      const [collections, total] = await Promise.all([
        prisma.collection.findMany({
          skip,
          take: parseInt(limit),
          include: {
            creator: {
              select: {
                id: true,
                username: true,
                profileImage: true
              }
            },
            _count: {
              select: { nfts: true }
            }
          },
          orderBy: { createdAt: 'desc' }
        }),
        prisma.collection.count()
      ]);

      res.status(200).json({
        success: true,
        data: collections,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      });
    } catch (error) {
      logger.error('Get all collections error', { error: error.message });
      res.status(500).json({
        success: false,
        message: 'Failed to fetch collections'
      });
    }
  }
}

module.exports = new CollectionController();
