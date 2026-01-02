const { prisma } = require('../config/database');
const { logger } = require('../utils/logger.util');
const marketplaceService = require('../services/marketplace.service');
const { decrypt } = require('../utils/encryption.util');

class MarketplaceController {
  /**
   * Create a listing
   */
  async createListing(req, res) {
    try {
      const userId = req.user.id;
      const { nftId, price, walletId } = req.body;

      // Validate input
      if (!nftId || !price || !walletId) {
        return res.status(400).json({
          success: false,
          message: 'Missing required fields: nftId, price, walletId'
        });
      }

      if (parseFloat(price) <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Price must be greater than 0'
        });
      }

      // Get NFT
      const nft = await prisma.nFT.findFirst({
        where: {
          id: nftId,
          ownerId: userId
        },
        include: {
          collection: true
        }
      });

      if (!nft) {
        return res.status(404).json({
          success: false,
          message: 'NFT not found or you do not own it'
        });
      }

      // Check if already listed
      const existingListing = await prisma.listing.findFirst({
        where: {
          nftId,
          status: 'active'
        }
      });

      if (existingListing) {
        return res.status(400).json({
          success: false,
          message: 'NFT is already listed'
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
      const result = await marketplaceService.createListing({
        nftContractAddress: nft.collection.contractAddress,
        tokenId: nft.tokenId,
        price,
        sellerPrivateKey: privateKey
      });

      // Save to database
      const listing = await prisma.listing.create({
        data: {
          nftId: nft.id,
          sellerId: userId,
          price: price.toString(),
          currency: 'ETH',
          status: 'active',
          blockchainListingId: result.listingId
        }
      });

      logger.info('Listing created', {
        userId,
        listingId: listing.id,
        blockchainListingId: result.listingId,
        nftId: nft.id
      });

      res.status(201).json({
        success: true,
        message: 'Listing created successfully',
        data: {
          ...listing,
          transactionHash: result.transactionHash
        }
      });
    } catch (error) {
      logger.error('Create listing error', { error: error.message });
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to create listing'
      });
    }
  }

  /**
   * Cancel a listing
   */
  async cancelListing(req, res) {
    try {
      const userId = req.user.id;
      const { listingId } = req.params;
      const { walletId } = req.body;

      // Get listing
      const listing = await prisma.listing.findFirst({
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
      const result = await marketplaceService.cancelListing({
        listingId: listing.blockchainListingId,
        sellerPrivateKey: privateKey
      });

      // Update database
      await prisma.listing.update({
        where: { id: listingId },
        data: { status: 'cancelled' }
      });

      logger.info('Listing cancelled', {
        userId,
        listingId,
        blockchainListingId: listing.blockchainListingId
      });

      res.status(200).json({
        success: true,
        message: 'Listing cancelled successfully',
        data: {
          transactionHash: result.transactionHash
        }
      });
    } catch (error) {
      logger.error('Cancel listing error', { error: error.message });
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to cancel listing'
      });
    }
  }

  /**
   * Get all active listings
   */
  async getListings(req, res) {
    try {
      const { page = 1, limit = 20, status = 'active' } = req.query;
      const skip = (page - 1) * limit;

      const [listings, total] = await Promise.all([
        prisma.listing.findMany({
          where: { status },
          skip,
          take: parseInt(limit),
          include: {
            nft: {
              include: {
                collection: {
                  select: {
                    name: true,
                    symbol: true,
                    contractAddress: true
                  }
                }
              }
            },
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
        prisma.listing.count({ where: { status } })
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
      logger.error('Get listings error', { error: error.message });
      res.status(500).json({
        success: false,
        message: 'Failed to fetch listings'
      });
    }
  }

  /**
   * Get listing by ID
   */
  async getListing(req, res) {
    try {
      const { listingId } = req.params;

      const listing = await prisma.listing.findUnique({
        where: { id: listingId },
        include: {
          nft: {
            include: {
              collection: true
            }
          },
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
      const blockchainListing = await marketplaceService.getListing(listing.blockchainListingId);

      res.status(200).json({
        success: true,
        data: {
          ...listing,
          blockchain: blockchainListing
        }
      });
    } catch (error) {
      logger.error('Get listing error', { error: error.message });
      res.status(500).json({
        success: false,
        message: 'Failed to fetch listing'
      });
    }
  }

  /**
   * Get user's listings
   */
  async getUserListings(req, res) {
    try {
      const userId = req.user.id;
      const { status } = req.query;

      const whereClause = { sellerId: userId };
      if (status) {
        whereClause.status = status;
      }

      const listings = await prisma.listing.findMany({
        where: whereClause,
        include: {
          nft: {
            include: {
              collection: {
                select: {
                  name: true,
                  symbol: true
                }
              }
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      });

      res.status(200).json({
        success: true,
        data: listings
      });
    } catch (error) {
      logger.error('Get user listings error', { error: error.message });
      res.status(500).json({
        success: false,
        message: 'Failed to fetch user listings'
      });
    }
  }

  /**
   * Buy an NFT from marketplace
   */
  async buyNFT(req, res) {
    try {
      const userId = req.user.id;
      const { listingId } = req.params;
      const { walletId } = req.body;

      // Get listing
      const listing = await prisma.listing.findFirst({
        where: {
          id: listingId,
          status: 'active'
        },
        include: {
          nft: {
            include: {
              collection: true
            }
          },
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
          message: 'Cannot buy your own NFT'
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

      // Buy NFT on blockchain
      const result = await marketplaceService.buyNFT({
        listingId: listing.blockchainListingId,
        buyerPrivateKey: privateKey
      });

      // Update listing status
      await prisma.listing.update({
        where: { id: listingId },
        data: { status: 'sold' }
      });

      // Update NFT owner
      await prisma.nFT.update({
        where: { id: listing.nftId },
        data: {
          ownerId: userId,
          walletId: wallet.id
        }
      });

      // Create transaction record
      const transaction = await prisma.transaction.create({
        data: {
          listingId: listing.id,
          nftId: listing.nftId,
          buyerId: userId,
          sellerId: listing.sellerId,
          buyerWalletId: wallet.id,
          sellerWalletId: listing.nft.walletId,
          amount: listing.price,
          currency: 'ETH',
          platformFee: (parseFloat(listing.price) * 0.025).toString(), // 2.5%
          txHash: result.transactionHash,
          blockchain: 'ethereum',
          status: 'confirmed'
        }
      });

      logger.info('NFT purchased', {
        userId,
        listingId,
        nftId: listing.nftId,
        price: listing.price
      });

      res.status(200).json({
        success: true,
        message: 'NFT purchased successfully',
        data: {
          transaction,
          transactionHash: result.transactionHash
        }
      });
    } catch (error) {
      logger.error('Buy NFT error', { error: error.message });
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to buy NFT'
      });
    }
  }
}

module.exports = new MarketplaceController();
