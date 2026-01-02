const { prisma } = require('../config/database');
const { logger } = require('../utils/logger.util');
const tokenMarketplaceService = require('../services/tokenMarketplace.service');
const { decrypt } = require('../utils/encryption.util');

class TokenMarketplaceController {
  /**
   * Create a token listing
   */
  async createListing(req, res) {
    try {
      const userId = req.user.id;
      const { tokenId, amount, pricePerToken, walletId } = req.body;

      // Validate input
      if (!tokenId || !amount || !pricePerToken || !walletId) {
        return res.status(400).json({
          success: false,
          message: 'Missing required fields: tokenId, amount, pricePerToken, walletId'
        });
      }

      if (parseInt(amount) <= 0 || parseFloat(pricePerToken) <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Amount and price must be greater than 0'
        });
      }

      // Get RWA Token
      const token = await prisma.rWAToken.findFirst({
        where: {
          id: tokenId,
          creatorId: userId
        }
      });

      if (!token) {
        return res.status(404).json({
          success: false,
          message: 'Token not found or you do not own it'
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

      // Create listing on blockchain
      const result = await tokenMarketplaceService.createTokenListing({
        tokenContractAddress: token.contractAddress,
        amount: parseInt(amount),
        pricePerToken,
        sellerPrivateKey: privateKey
      });

      // Save to database
      const listing = await prisma.tokenListing.create({
        data: {
          tokenId: token.id,
          sellerId: userId,
          amount: amount.toString(),
          pricePerToken: pricePerToken.toString(),
          currency: 'ETH',
          status: 'active',
          blockchainListingId: result.listingId
        }
      });

      logger.info('Token listing created', {
        userId,
        listingId: listing.id,
        blockchainListingId: result.listingId,
        tokenId: token.id
      });

      res.status(201).json({
        success: true,
        message: 'Token listing created successfully',
        data: {
          ...listing,
          transactionHash: result.transactionHash
        }
      });
    } catch (error) {
      logger.error('Create token listing error', { error: error.message });
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to create token listing'
      });
    }
  }

  /**
   * Cancel a token listing
   */
  async cancelListing(req, res) {
    try {
      const userId = req.user.id;
      const { listingId } = req.params;
      const { walletId } = req.body;

      // Get listing
      const listing = await prisma.tokenListing.findFirst({
        where: {
          id: listingId,
          sellerId: userId,
          status: 'active'
        }
      });

      if (!listing) {
        return res.status(404).json({
          success: false,
          message: 'Listing not found or already cancelled'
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

      // Cancel listing on blockchain
      const result = await tokenMarketplaceService.cancelTokenListing({
        listingId: listing.blockchainListingId,
        sellerPrivateKey: privateKey
      });

      // Update database
      await prisma.tokenListing.update({
        where: { id: listingId },
        data: { status: 'cancelled' }
      });

      logger.info('Token listing cancelled', {
        userId,
        listingId,
        blockchainListingId: listing.blockchainListingId
      });

      res.status(200).json({
        success: true,
        message: 'Token listing cancelled successfully',
        data: {
          transactionHash: result.transactionHash
        }
      });
    } catch (error) {
      logger.error('Cancel token listing error', { error: error.message });
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to cancel token listing'
      });
    }
  }

  /**
   * Buy tokens from marketplace
   */
  async buyTokens(req, res) {
    try {
      const userId = req.user.id;
      const { listingId } = req.params;
      const { amount, walletId } = req.body;

      if (!amount || parseInt(amount) <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Invalid amount'
        });
      }

      // Get listing
      const listing = await prisma.tokenListing.findFirst({
        where: {
          id: listingId,
          status: 'active'
        },
        include: {
          token: true,
          seller: true
        }
      });

      if (!listing) {
        return res.status(404).json({
          success: false,
          message: 'Listing not found or not active'
        });
      }

      if (listing.sellerId === userId) {
        return res.status(400).json({
          success: false,
          message: 'Cannot buy your own tokens'
        });
      }

      if (parseInt(amount) > parseInt(listing.amount)) {
        return res.status(400).json({
          success: false,
          message: 'Amount exceeds available tokens'
        });
      }

      // Get buyer wallet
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

      // Buy tokens on blockchain
      const result = await tokenMarketplaceService.buyTokens({
        listingId: listing.blockchainListingId,
        amount: parseInt(amount),
        buyerPrivateKey: privateKey
      });

      // Update listing amount
      const newAmount = parseInt(listing.amount) - parseInt(amount);
      await prisma.tokenListing.update({
        where: { id: listingId },
        data: {
          amount: newAmount.toString(),
          status: newAmount === 0 ? 'sold' : 'active'
        }
      });

      // Create transaction record
      const transaction = await prisma.tokenTransaction.create({
        data: {
          listingId: listing.id,
          tokenId: listing.tokenId,
          buyerId: userId,
          sellerId: listing.sellerId,
          amount: amount.toString(),
          pricePerToken: listing.pricePerToken,
          totalPrice: (parseFloat(listing.pricePerToken) * parseInt(amount)).toString(),
          currency: 'ETH',
          platformFee: (parseFloat(listing.pricePerToken) * parseInt(amount) * 0.025).toString(),
          txHash: result.transactionHash,
          blockchain: 'ethereum',
          status: 'confirmed'
        }
      });

      logger.info('Tokens purchased', {
        userId,
        listingId,
        tokenId: listing.tokenId,
        amount
      });

      res.status(200).json({
        success: true,
        message: 'Tokens purchased successfully',
        data: {
          transaction,
          transactionHash: result.transactionHash
        }
      });
    } catch (error) {
      logger.error('Buy tokens error', { error: error.message });
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to buy tokens'
      });
    }
  }

  /**
   * Get all active token listings
   */
  async getListings(req, res) {
    try {
      const { page = 1, limit = 20, status = 'active' } = req.query;
      const skip = (page - 1) * limit;

      const [listings, total] = await Promise.all([
        prisma.tokenListing.findMany({
          where: { status },
          skip,
          take: parseInt(limit),
          include: {
            token: true,
            seller: {
              select: {
                id: true,
                username: true,
                profileImage: true
              }
            }
          },
          orderBy: { createdAt: 'desc' }
        }),
        prisma.tokenListing.count({ where: { status } })
      ]);

      res.status(200).json({
        success: true,
        data: listings,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      });
    } catch (error) {
      logger.error('Get token listings error', { error: error.message });
      res.status(500).json({
        success: false,
        message: 'Failed to fetch token listings'
      });
    }
  }

  /**
   * Get token listing by ID
   */
  async getListing(req, res) {
    try {
      const { listingId } = req.params;

      const listing = await prisma.tokenListing.findUnique({
        where: { id: listingId },
        include: {
          token: true,
          seller: {
            select: {
              id: true,
              username: true,
              profileImage: true
            }
          }
        }
      });

      if (!listing) {
        return res.status(404).json({
          success: false,
          message: 'Listing not found'
        });
      }

      // Get blockchain info
      const blockchainListing = await tokenMarketplaceService.getTokenListing(listing.blockchainListingId);

      res.status(200).json({
        success: true,
        data: {
          ...listing,
          blockchain: blockchainListing
        }
      });
    } catch (error) {
      logger.error('Get token listing error', { error: error.message });
      res.status(500).json({
        success: false,
        message: 'Failed to fetch token listing'
      });
    }
  }

  /**
   * Get user's token listings
   */
  async getUserListings(req, res) {
    try {
      const userId = req.user.id;
      const { status } = req.query;

      const whereClause = { sellerId: userId };
      if (status) {
        whereClause.status = status;
      }

      const listings = await prisma.tokenListing.findMany({
        where: whereClause,
        include: {
          token: true
        },
        orderBy: { createdAt: 'desc' }
      });

      res.status(200).json({
        success: true,
        data: listings
      });
    } catch (error) {
      logger.error('Get user token listings error', { error: error.message });
      res.status(500).json({
        success: false,
        message: 'Failed to fetch user token listings'
      });
    }
  }
}

module.exports = new TokenMarketplaceController();
