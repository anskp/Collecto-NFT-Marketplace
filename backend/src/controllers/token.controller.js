const { prisma } = require('../config/database');
const { logger } = require('../utils/logger.util');
const factoryService = require('../services/factory.service');
const { decrypt } = require('../utils/encryption.util');

class TokenController {
  /**
   * Create a new RWA token
   */
  async createToken(req, res) {
    try {
      const userId = req.user.id;
      const { name, symbol, initialSupply, description, icon, customIcon, walletId } = req.body;

      // Validate input
      if (!name || !symbol || !initialSupply || !walletId) {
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

      // Create token on blockchain
      const result = await factoryService.createToken({
        name,
        symbol,
        initialSupply: parseInt(initialSupply),
        creatorPrivateKey: privateKey
      });

      // Save to database
      const token = await prisma.rWAToken.create({
        data: {
          name,
          symbol,
          description: description || null,
          icon: customIcon || icon || 'coins', // Store custom SVG or icon ID
          initialSupply: initialSupply.toString(),
          contractAddress: result.tokenAddress,
          blockchain: 'ethereum',
          creatorId: userId
        }
      });

      logger.info('Token created', {
        userId,
        tokenId: token.id,
        contractAddress: result.tokenAddress
      });

      res.status(201).json({
        success: true,
        message: 'Token created successfully',
        data: {
          ...token,
          transactionHash: result.transactionHash
        }
      });
    } catch (error) {
      logger.error('Create token error', { error: error.message });
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to create token'
      });
    }
  }

  /**
   * Get user's tokens
   */
  async getUserTokens(req, res) {
    try {
      const userId = req.user.id;

      const tokens = await prisma.rWAToken.findMany({
        where: { creatorId: userId },
        orderBy: { createdAt: 'desc' }
      });

      res.status(200).json({
        success: true,
        data: tokens
      });
    } catch (error) {
      logger.error('Get user tokens error', { error: error.message });
      res.status(500).json({
        success: false,
        message: 'Failed to fetch tokens'
      });
    }
  }

  /**
   * Get token by ID
   */
  async getToken(req, res) {
    try {
      const { tokenId } = req.params;

      const token = await prisma.rWAToken.findUnique({
        where: { id: tokenId },
        include: {
          creator: {
            select: {
              id: true,
              username: true,
              profileImage: true
            }
          }
        }
      });

      if (!token) {
        return res.status(404).json({
          success: false,
          message: 'Token not found'
        });
      }

      // Get blockchain info
      const blockchainInfo = await factoryService.getTokenInfo(token.contractAddress);

      res.status(200).json({
        success: true,
        data: {
          ...token,
          blockchain: blockchainInfo
        }
      });
    } catch (error) {
      logger.error('Get token error', { error: error.message });
      res.status(500).json({
        success: false,
        message: 'Failed to fetch token'
      });
    }
  }

  /**
   * Get all tokens (marketplace)
   */
  async getAllTokens(req, res) {
    try {
      const { page = 1, limit = 20 } = req.query;
      const skip = (page - 1) * limit;

      const [tokens, total] = await Promise.all([
        prisma.rWAToken.findMany({
          skip,
          take: parseInt(limit),
          include: {
            creator: {
              select: {
                id: true,
                username: true,
                profileImage: true
              }
            }
          },
          orderBy: { createdAt: 'desc' }
        }),
        prisma.rWAToken.count()
      ]);

      res.status(200).json({
        success: true,
        data: tokens,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      });
    } catch (error) {
      logger.error('Get all tokens error', { error: error.message });
      res.status(500).json({
        success: false,
        message: 'Failed to fetch tokens'
      });
    }
  }
}

module.exports = new TokenController();
