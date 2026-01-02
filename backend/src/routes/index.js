const express = require('express');
const router = express.Router();

// Import route modules
const authRoutes = require('./auth.routes');
const walletRoutes = require('./wallet.routes');
const nftRoutes = require('./nft.routes');
const marketplaceRoutes = require('./marketplace.routes');
const tokenMarketplaceRoutes = require('./tokenMarketplace.routes');
const transactionRoutes = require('./transaction.routes');
const userRoutes = require('./user.routes');
const collectionRoutes = require('./collection.routes');
const tokenRoutes = require('./token.routes');

// API health check
router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'NFT Marketplace API is running',
    timestamp: new Date().toISOString(),
    version: process.env.API_VERSION || 'v1',
  });
});

// Mount routes
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/wallets', walletRoutes);
router.use('/collections', collectionRoutes);
router.use('/tokens', tokenRoutes);
router.use('/nfts', nftRoutes);
router.use('/marketplace', marketplaceRoutes); // NFT Marketplace
router.use('/token-marketplace', tokenMarketplaceRoutes); // Token Marketplace
router.use('/transactions', transactionRoutes);

module.exports = router;