const express = require('express');
const router = express.Router();
const tokenController = require('../controllers/token.controller');
const { authenticateToken } = require('../middleware/auth.middleware');

// Create token
router.post('/', authenticateToken, tokenController.createToken);

// Get user's tokens
router.get('/my-tokens', authenticateToken, tokenController.getUserTokens);

// Get all tokens (marketplace)
router.get('/', tokenController.getAllTokens);

// Get token by ID
router.get('/:tokenId', tokenController.getToken);

module.exports = router;
