const express = require('express');
const router = express.Router();
const transactionController = require('../controllers/transaction.controller');
const { authenticateToken } = require('../middleware/auth.middleware');

router.post('/withdraw/:nftId', authenticateToken, transactionController.withdrawNFT);
router.get('/', authenticateToken, transactionController.getUserTransactions);
router.get('/:transactionId', authenticateToken, transactionController.getTransactionById);

module.exports = router;