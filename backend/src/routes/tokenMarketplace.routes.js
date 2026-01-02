const express = require('express');
const router = express.Router();
const tokenMarketplaceController = require('../controllers/tokenMarketplace.controller');
const { authenticateToken } = require('../middleware/auth.middleware');

// Create token listing
router.post('/list', authenticateToken, tokenMarketplaceController.createListing);

// Cancel token listing
router.delete('/list/:listingId', authenticateToken, tokenMarketplaceController.cancelListing);

// Buy tokens
router.post('/buy/:listingId', authenticateToken, tokenMarketplaceController.buyTokens);

// Get all token listings
router.get('/listings', tokenMarketplaceController.getListings);

// Get token listing by ID
router.get('/listings/:listingId', tokenMarketplaceController.getListing);

// Get user's token listings
router.get('/my-listings', authenticateToken, tokenMarketplaceController.getUserListings);

module.exports = router;
