const express = require('express');
const router = express.Router();
const walletController = require('../controllers/wallet.controller');
const { authenticateToken } = require('../middleware/auth.middleware');

/**
 * @route   POST /api/v1/wallets/create
 * @desc    Create both ETH and Solana wallets for the user (returns mnemonic)
 * @access  Private
 */
router.post('/create', authenticateToken, walletController.createUserWallets);

/**
 * @route   POST /api/v1/wallets/ethereum/create
 * @desc    Create a new Ethereum wallet for the user
 * @access  Private
 */
router.post('/ethereum/create', authenticateToken, walletController.createEthereumWallet);

/**
 * @route   POST /api/v1/wallets/solana/create
 * @desc    Create a new Solana wallet for the user
 * @access  Private
 */
router.post('/solana/create', authenticateToken, walletController.createSolanaWallet);

/**
 * @route   POST /api/v1/wallets/connect
 * @desc    Connect an external wallet (MetaMask, Phantom, etc.)
 * @access  Private
 */
router.post('/connect', authenticateToken, walletController.connectWallet);

/**
 * @route   GET /api/v1/wallets
 * @desc    Get all wallets for the authenticated user
 * @access  Private
 */
router.get('/', authenticateToken, walletController.getUserWallets);

/**
 * @route   GET /api/v1/wallets/:walletId
 * @desc    Get wallet by ID
 * @access  Private
 */
router.get('/:walletId', authenticateToken, walletController.getWalletById);

/**
 * @route   GET /api/v1/wallets/:walletId/balance
 * @desc    Get wallet balance from blockchain
 * @access  Private
 */
router.get('/:walletId/balance', authenticateToken, walletController.getWalletBalance);

/**
 * @route   POST /api/v1/wallets/:walletId/private-key
 * @desc    Get wallet private key (requires password confirmation)
 * @access  Private
 */
router.post('/:walletId/private-key', authenticateToken, walletController.getWalletPrivateKey);

/**
 * @route   PATCH /api/v1/wallets/:walletId
 * @desc    Update wallet (label, isPrimary, etc.)
 * @access  Private
 */
router.patch('/:walletId', authenticateToken, walletController.updateWallet);

module.exports = router;