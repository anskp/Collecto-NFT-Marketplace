const express = require('express');
const router = express.Router();
const nftController = require('../controllers/nft.controller');
const { authenticateToken } = require('../middleware/auth.middleware');

// Mint NFT into collection
router.post('/mint', authenticateToken, nftController.mintNFT);

// Get user's NFTs
router.get('/my-nfts', authenticateToken, nftController.getUserNFTs);

// Get NFT by ID
router.get('/:nftId', nftController.getNFT);

module.exports = router;