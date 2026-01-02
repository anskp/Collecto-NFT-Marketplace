const walletService = require('../services/wallet.service');
const { 
  successResponse, 
  errorResponse,
  validationErrorResponse,
} = require('../utils/response.util');
const { BLOCKCHAIN_NETWORKS, WALLET_TYPES, MESSAGES } = require('../config/constants');
const { logger } = require('../utils/logger.util');

class WalletController {
  /**
   * Create both ETH and Solana wallets for user
   * POST /api/v1/wallets/create
   */
  async createUserWallets(req, res) {
    try {
      const userId = req.user.id;

      const result = await walletService.createUserWallets(userId);

      res.status(201).json({
        success: true,
        message: 'Wallets created successfully',
        data: {
          wallets: result.wallets,
          mnemonic: result.mnemonic,
          warning: result.warning
        }
      });
    } catch (error) {
      logger.error('Create user wallets error', { error: error.message });
      res.status(400).json({
        success: false,
        message: error.message || 'Failed to create wallets'
      });
    }
  }

  /**
   * Create Ethereum wallet
   * POST /api/v1/wallets/ethereum/create
   */
  async createEthereumWallet(req, res) {
    try {
      const { userId } = req.user; // Assuming auth middleware sets req.user
      const { walletType, label } = req.body;

      const result = await walletService.createEthereumWallet(
        userId,
        walletType || WALLET_TYPES.PROGRAMMATIC,
        label
      );

      return successResponse(
        res,
        result,
        MESSAGES.SUCCESS.WALLET_CREATED,
        201
      );
    } catch (error) {
      logger.error('Create Ethereum wallet error', { error: error.message });
      return errorResponse(
        res,
        error.message || 'Failed to create Ethereum wallet',
        400
      );
    }
  }

  /**
   * Create Solana wallet
   * POST /api/v1/wallets/solana/create
   */
  async createSolanaWallet(req, res) {
    try {
      const { userId } = req.user;
      const { walletType, label } = req.body;

      const result = await walletService.createSolanaWallet(
        userId,
        walletType || WALLET_TYPES.PROGRAMMATIC,
        label
      );

      return successResponse(
        res,
        result,
        MESSAGES.SUCCESS.WALLET_CREATED,
        201
      );
    } catch (error) {
      logger.error('Create Solana wallet error', { error: error.message });
      return errorResponse(
        res,
        error.message || 'Failed to create Solana wallet',
        400
      );
    }
  }

  /**
   * Connect external wallet
   * POST /api/v1/wallets/connect
   */
  async connectWallet(req, res) {
    try {
      const { userId } = req.user;
      const { blockchain, address, walletType } = req.body;

      // Validation
      if (!blockchain || !address || !walletType) {
        return validationErrorResponse(res, {
          blockchain: 'Blockchain is required',
          address: 'Wallet address is required',
          walletType: 'Wallet type is required',
        });
      }

      if (!Object.values(BLOCKCHAIN_NETWORKS).includes(blockchain)) {
        return validationErrorResponse(res, {
          blockchain: 'Invalid blockchain network',
        });
      }

      const wallet = await walletService.connectExternalWallet(
        userId,
        blockchain,
        address,
        walletType
      );

      return successResponse(
        res,
        { wallet },
        'Wallet connected successfully',
        201
      );
    } catch (error) {
      logger.error('Connect wallet error', { error: error.message });
      return errorResponse(
        res,
        error.message || 'Failed to connect wallet',
        400
      );
    }
  }

  /**
   * Get user wallets
   * GET /api/v1/wallets
   */
  async getUserWallets(req, res) {
    try {
      const userId = req.user.id;

      const wallets = await walletService.getUserWallets(userId);

      res.status(200).json({
        success: true,
        data: wallets,
        message: 'Wallets retrieved successfully'
      });
    } catch (error) {
      logger.error('Get user wallets error', { error: error.message });
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve wallets'
      });
    }
  }

  /**
   * Get wallet by ID
   * GET /api/v1/wallets/:walletId
   */
  async getWalletById(req, res) {
    try {
      const { userId } = req.user;
      const { walletId } = req.params;

      const { Wallet } = require('../models');
      const wallet = await Wallet.findOne({
        where: { id: walletId, userId },
      });

      if (!wallet) {
        return errorResponse(res, MESSAGES.ERROR.WALLET_NOT_FOUND, 404);
      }

      return successResponse(
        res,
        { wallet: wallet.getSafeWalletInfo() },
        'Wallet retrieved successfully'
      );
    } catch (error) {
      logger.error('Get wallet by ID error', { error: error.message });
      return errorResponse(
        res,
        'Failed to retrieve wallet',
        500
      );
    }
  }

  /**
   * Get wallet balance
   * GET /api/v1/wallets/:walletId/balance
   */
  async getWalletBalance(req, res) {
    try {
      const { walletId } = req.params;

      const balanceInfo = await walletService.getWalletBalance(walletId);

      return successResponse(
        res,
        balanceInfo,
        'Balance retrieved successfully'
      );
    } catch (error) {
      logger.error('Get wallet balance error', { error: error.message });
      return errorResponse(
        res,
        error.message || 'Failed to retrieve balance',
        500
      );
    }
  }

  /**
   * Get wallet private key (admin/owner only - use with extreme caution)
   * POST /api/v1/wallets/:walletId/private-key
   */
  async getWalletPrivateKey(req, res) {
    try {
      const { userId } = req.user;
      const { walletId } = req.params;
      const { confirmPassword } = req.body;

      // Additional security check - require password confirmation
      if (!confirmPassword) {
        return validationErrorResponse(res, {
          confirmPassword: 'Password confirmation is required',
        });
      }

      // Verify user password
      const { User } = require('../models');
      const user = await User.findByPk(userId);
      const isPasswordValid = await user.comparePassword(confirmPassword);

      if (!isPasswordValid) {
        return errorResponse(res, 'Invalid password', 401);
      }

      const privateKey = await walletService.getWalletPrivateKey(walletId, userId);

      return successResponse(
        res,
        { privateKey },
        'Private key retrieved successfully'
      );
    } catch (error) {
      logger.error('Get wallet private key error', { error: error.message });
      return errorResponse(
        res,
        error.message || 'Failed to retrieve private key',
        500
      );
    }
  }

  /**
   * Update wallet label
   * PATCH /api/v1/wallets/:walletId
   */
  async updateWallet(req, res) {
    try {
      const { userId } = req.user;
      const { walletId } = req.params;
      const { label, isPrimary } = req.body;

      const { Wallet } = require('../models');
      const wallet = await Wallet.findOne({
        where: { id: walletId, userId },
      });

      if (!wallet) {
        return errorResponse(res, MESSAGES.ERROR.WALLET_NOT_FOUND, 404);
      }

      // If setting as primary, unset other primary wallets of same blockchain
      if (isPrimary) {
        await Wallet.update(
          { isPrimary: false },
          { where: { userId, blockchain: wallet.blockchain, id: { [require('sequelize').Op.ne]: walletId } } }
        );
      }

      await wallet.update({ label, isPrimary });

      return successResponse(
        res,
        { wallet: wallet.getSafeWalletInfo() },
        'Wallet updated successfully'
      );
    } catch (error) {
      logger.error('Update wallet error', { error: error.message });
      return errorResponse(
        res,
        'Failed to update wallet',
        500
      );
    }
  }
}

module.exports = new WalletController();