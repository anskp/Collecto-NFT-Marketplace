const express = require('express');
const router = express.Router();
const collectionController = require('../controllers/collection.controller');
const { authenticateToken } = require('../middleware/auth.middleware');

// Create collection
router.post('/', authenticateToken, collectionController.createCollection);

// Get user's collections
router.get('/my-collections', authenticateToken, collectionController.getUserCollections);

// Get all collections (marketplace)
router.get('/', collectionController.getAllCollections);

// Get collection by ID
router.get('/:collectionId', collectionController.getCollection);

module.exports = router;
