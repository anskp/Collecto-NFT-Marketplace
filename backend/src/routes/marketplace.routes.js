const express = require('express');
const router = express.Router();
const marketplaceController = require('../controllers/marketplace.controller');
const { authenticateToken } = require('../middleware/auth.middleware');

// Create listing
router.post('/list', authenticateToken, marketplaceController.createListing);

// Cancel listing
router.delete('/list/:listingId', authenticateToken, marketplaceController.cancelListing);

// Get all listings
router.get('/listings', marketplaceController.getListings);

// Get listing by ID
router.get('/listings/:listingId', marketplaceController.getListing);

// Get user's listings
router.get('/my-listings', authenticateToken, marketplaceController.getUserListings);

// Buy NFT
router.post('/buy/:listingId', authenticateToken, marketplaceController.buyNFT);

module.exports = router;
