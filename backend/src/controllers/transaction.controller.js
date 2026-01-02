const transactionService = require('../services/transaction.service');
const { logger } = require('../utils/logger.util');

class TransactionController {
  /**
   * Withdraw NFT
   */
  async withdrawNFT(req, res) {
    try {
      const userId = req.user.id;
      const { nftId } = req.params;

      res.status(200).json({
        success: true,
        message: 'NFT withdrawal will be implemented soon',
        data: { nftId, userId }
      });
    } catch (error) {
      logger.error('Withdraw NFT error', { error: error.message });
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  /**
   * Get user transactions
   */
  async getUserTransactions(req, res) {
    try {
      const userId = req.user.id;
      const transactions = await transactionService.getUserTransactions(userId);

      res.status(200).json({
        success: true,
        data: transactions
      });
    } catch (error) {
      logger.error('Get user transactions error', { error: error.message });
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  /**
   * Get transaction by ID
   */
  async getTransactionById(req, res) {
    try {
      const { transactionId } = req.params;
      const transaction = await transactionService.getTransactionById(transactionId);

      if (!transaction) {
        return res.status(404).json({
          success: false,
          message: 'Transaction not found'
        });
      }

      res.status(200).json({
        success: true,
        data: transaction
      });
    } catch (error) {
      logger.error('Get transaction by ID error', { error: error.message });
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }
}

module.exports = new TransactionController();