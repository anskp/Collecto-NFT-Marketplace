const { ethers } = require('ethers');
const { Keypair } = require('@solana/web3.js');
const { prisma } = require('../config/database');
const { encrypt, decrypt } = require('../utils/encryption.util');
const { logger, logAudit } = require('../utils/logger.util');
const PlatformVaultService = require('./platformVault.service');
const { 
  BLOCKCHAIN_NETWORKS, 
  WALLET_TYPES, 
  MESSAGES,
  AUDIT_ACTIONS,
} = require('../config/constants');
const { 
  ethProvider, 
  solanaConnection 
} = require('../config/blockchain');

class WalletService {
  /**
   * Create both ETH and Solana wallets for a new user
   * @param {string} userId - User ID
   * @returns {object} - Created wallets info with mnemonic
   */
  async createUserWallets(userId) {
    try {
      // Check if user already has wallets
      const existingWallets = await prisma.wallet.findMany({
        where: { userId },
      });

      if (existingWallets.length > 0) {
        throw new Error('User already has wallets');
      }

      // Generate wallets using platform vault service
      const walletData = await PlatformVaultService.generateUserWallets(userId);

      // Create ETH wallet record
      const ethWallet = await prisma.wallet.create({
        data: {
          userId,
          address: walletData.eth.address,
          blockchain: 'ethereum',
          encryptedKey: walletData.eth.privateKey,
          isActive: true,
        },
      });

      // Create Solana wallet record
      const solanaWallet = await prisma.wallet.create({
        data: {
          userId,
          address: walletData.solana.address,
          blockchain: 'solana',
          encryptedKey: walletData.solana.privateKey,
          isActive: true,
        },
      });

      // Create audit logs
      await prisma.auditLog.create({
        data: {
          userId,
          action: 'wallet_created',
          resource: 'wallet',
          resourceId: ethWallet.id,
          details: {
            blockchain: 'ethereum',
            address: walletData.eth.address,
          },
        },
      });

      await prisma.auditLog.create({
        data: {
          userId,
          action: 'wallet_created',
          resource: 'wallet',
          resourceId: solanaWallet.id,
          details: {
            blockchain: 'solana',
            address: walletData.solana.address,
          },
        },
      });

      logger.info('User wallets created', {
        userId,
        ethAddress: walletData.eth.address,
        solanaAddress: walletData.solana.address,
      });

      return {
        wallets: {
          eth: {
            id: ethWallet.id,
            address: ethWallet.address,
            blockchain: ethWallet.blockchain,
            isActive: ethWallet.isActive,
          },
          solana: {
            id: solanaWallet.id,
            address: solanaWallet.address,
            blockchain: solanaWallet.blockchain,
            isActive: solanaWallet.isActive,
          },
        },
        mnemonic: walletData.mnemonic,
        warning: 'SAVE YOUR MNEMONIC SECURELY. THIS IS THE ONLY TIME IT WILL BE SHOWN!',
      };
    } catch (error) {
      logger.error('Error creating user wallets', { error: error.message, userId });
      throw error;
    }
  }

  /**
   * Create a new Ethereum wallet for a user
   * @param {string} userId - User ID
   * @param {string} walletType - Type of wallet (programmatic or external)
   * @param {string} label - Optional wallet label
   * @returns {object} - Created wallet info
   */
  async createEthereumWallet(userId, walletType = WALLET_TYPES.PROGRAMMATIC, label = null) {
    try {
      // Check if user already has an Ethereum wallet
      const existingWallet = await Wallet.findOne({
        where: {
          userId,
          blockchain: BLOCKCHAIN_NETWORKS.ETHEREUM,
        },
      });

      if (existingWallet) {
        throw new Error(MESSAGES.ERROR.WALLET_EXISTS);
      }

      // Generate new Ethereum wallet
      const ethWallet = ethers.Wallet.createRandom();
      
      // Encrypt private key and mnemonic
      const encryptedPrivateKey = encrypt(ethWallet.privateKey);
      const encryptedMnemonic = ethWallet.mnemonic ? encrypt(ethWallet.mnemonic.phrase) : null;

      // Create wallet record in database
      const wallet = await Wallet.create({
        userId,
        blockchain: BLOCKCHAIN_NETWORKS.ETHEREUM,
        walletType,
        address: ethWallet.address,
        encryptedPrivateKey,
        mnemonic: encryptedMnemonic,
        isPrimary: true,
        label: label || 'My Ethereum Wallet',
      });

      // Create audit log
      await AuditLog.create({
        action: AUDIT_ACTIONS.WALLET_CREATED,
        userId,
        resourceType: 'Wallet',
        resourceId: wallet.id,
        details: {
          blockchain: BLOCKCHAIN_NETWORKS.ETHEREUM,
          address: ethWallet.address,
          walletType,
        },
      });

      logger.info('Ethereum wallet created', {
        userId,
        address: ethWallet.address,
      });

      // Return wallet info with mnemonic (ONLY TIME IT'S SHOWN)
      return {
        wallet: wallet.getSafeWalletInfo(),
        mnemonic: ethWallet.mnemonic ? ethWallet.mnemonic.phrase : null,
        privateKey: ethWallet.privateKey, // For demo purposes - should be shown only once
        warning: 'SAVE YOUR MNEMONIC AND PRIVATE KEY SECURELY. THIS IS THE ONLY TIME IT WILL BE SHOWN!',
      };
    } catch (error) {
      logger.error('Error creating Ethereum wallet', { error: error.message, userId });
      throw error;
    }
  }

  /**
   * Create a new Solana wallet for a user
   * @param {string} userId - User ID
   * @param {string} walletType - Type of wallet
   * @param {string} label - Optional wallet label
   * @returns {object} - Created wallet info
   */
  async createSolanaWallet(userId, walletType = WALLET_TYPES.PROGRAMMATIC, label = null) {
    try {
      // Check if user already has a Solana wallet
      const existingWallet = await Wallet.findOne({
        where: {
          userId,
          blockchain: BLOCKCHAIN_NETWORKS.SOLANA,
        },
      });

      if (existingWallet) {
        throw new Error(MESSAGES.ERROR.WALLET_EXISTS);
      }

      // Generate new Solana keypair
      const solanaKeypair = Keypair.generate();
      
      // Convert secret key to base64 for storage
      const secretKeyBase64 = Buffer.from(solanaKeypair.secretKey).toString('base64');
      const encryptedPrivateKey = encrypt(secretKeyBase64);

      // Create wallet record in database
      const wallet = await Wallet.create({
        userId,
        blockchain: BLOCKCHAIN_NETWORKS.SOLANA,
        walletType,
        address: solanaKeypair.publicKey.toString(),
        publicKey: solanaKeypair.publicKey.toString(),
        encryptedPrivateKey,
        isPrimary: true,
        label: label || 'My Solana Wallet',
      });

      // Create audit log
      await AuditLog.create({
        action: AUDIT_ACTIONS.WALLET_CREATED,
        userId,
        resourceType: 'Wallet',
        resourceId: wallet.id,
        details: {
          blockchain: BLOCKCHAIN_NETWORKS.SOLANA,
          address: solanaKeypair.publicKey.toString(),
          walletType,
        },
      });

      logger.info('Solana wallet created', {
        userId,
        address: solanaKeypair.publicKey.toString(),
      });

      // Return wallet info with secret key (ONLY TIME IT'S SHOWN)
      return {
        wallet: wallet.getSafeWalletInfo(),
        secretKey: Array.from(solanaKeypair.secretKey), // As array for Solana CLI format
        secretKeyBase64: secretKeyBase64, // Base64 format for easier storage
        warning: 'SAVE YOUR SECRET KEY SECURELY. THIS IS THE ONLY TIME IT WILL BE SHOWN!',
      };
    } catch (error) {
      logger.error('Error creating Solana wallet', { error: error.message, userId });
      throw error;
    }
  }

  /**
   * Connect an external wallet (MetaMask, Phantom, etc.)
   * @param {string} userId - User ID
   * @param {string} blockchain - Blockchain network
   * @param {string} address - Wallet address
   * @param {string} walletType - Type of wallet
   * @returns {object} - Connected wallet info
   */
  async connectExternalWallet(userId, blockchain, address, walletType) {
    try {
      // Check if wallet already exists
      const existingWallet = await Wallet.findOne({
        where: { address },
      });

      if (existingWallet) {
        if (existingWallet.userId === userId) {
          return existingWallet.getSafeWalletInfo();
        }
        throw new Error('This wallet is already connected to another account');
      }

      // Create wallet record
      const wallet = await Wallet.create({
        userId,
        blockchain,
        walletType,
        address,
        publicKey: blockchain === BLOCKCHAIN_NETWORKS.SOLANA ? address : null,
        isPrimary: true,
        label: `My ${blockchain} Wallet`,
      });

      // Create audit log
      await AuditLog.create({
        action: AUDIT_ACTIONS.WALLET_CONNECTED,
        userId,
        resourceType: 'Wallet',
        resourceId: wallet.id,
        details: {
          blockchain,
          address,
          walletType,
        },
      });

      logger.info('External wallet connected', { userId, address, blockchain });

      return wallet.getSafeWalletInfo();
    } catch (error) {
      logger.error('Error connecting external wallet', { error: error.message, userId });
      throw error;
    }
  }

  /**
   * Get all wallets for a user
   * @param {string} userId - User ID
   * @returns {array} - Array of wallets
   */
  async getUserWallets(userId) {
    try {
      const wallets = await prisma.wallet.findMany({
        where: { userId },
        orderBy: [
          { isActive: 'desc' },
          { createdAt: 'desc' }
        ],
      });

      return wallets.map(wallet => ({
        id: wallet.id,
        address: wallet.address,
        blockchain: wallet.blockchain,
        isActive: wallet.isActive,
        createdAt: wallet.createdAt,
        updatedAt: wallet.updatedAt,
      }));
    } catch (error) {
      logger.error('Error getting user wallets', { error: error.message, userId });
      throw error;
    }
  }

  /**
   * Get wallet balance from blockchain
   * @param {string} walletId - Wallet ID
   * @returns {object} - Balance info
   */
  async getWalletBalance(walletId) {
    try {
      const wallet = await Wallet.findByPk(walletId);
      if (!wallet) {
        throw new Error(MESSAGES.ERROR.WALLET_NOT_FOUND);
      }

      let balance;
      if (wallet.blockchain === BLOCKCHAIN_NETWORKS.ETHEREUM) {
        balance = await ethProvider.getBalance(wallet.address);
        balance = ethers.formatEther(balance);
      } else if (wallet.blockchain === BLOCKCHAIN_NETWORKS.SOLANA) {
        const publicKey = new (require('@solana/web3.js').PublicKey)(wallet.address);
        const balanceLamports = await solanaConnection.getBalance(publicKey);
        balance = balanceLamports / 1e9; // Convert lamports to SOL
      }

      // Update cached balance
      await wallet.update({
        balance,
        lastBalanceUpdate: new Date(),
      });

      return {
        balance,
        currency: wallet.blockchain === BLOCKCHAIN_NETWORKS.ETHEREUM ? 'ETH' : 'SOL',
        address: wallet.address,
      };
    } catch (error) {
      logger.error('Error getting wallet balance', { error: error.message, walletId });
      throw error;
    }
  }

  /**
   * Get wallet private key (use with caution)
   * @param {string} walletId - Wallet ID
   * @param {string} userId - User ID (for authorization)
   * @returns {string} - Decrypted private key
   */
  async getWalletPrivateKey(walletId, userId) {
    try {
      const wallet = await Wallet.findOne({
        where: { id: walletId, userId },
      });

      if (!wallet) {
        throw new Error(MESSAGES.ERROR.WALLET_NOT_FOUND);
      }

      if (!wallet.encryptedPrivateKey) {
        throw new Error('No private key available for this wallet');
      }

      const privateKey = decrypt(wallet.encryptedPrivateKey);
      
      // Log this sensitive action
      await AuditLog.create({
        action: AUDIT_ACTIONS.ADMIN_ACTION,
        userId,
        resourceType: 'Wallet',
        resourceId: walletId,
        details: {
          action: 'private_key_retrieved',
        },
      });

      return privateKey;
    } catch (error) {
      logger.error('Error retrieving wallet private key', { error: error.message, walletId });
      throw error;
    }
  }
}

module.exports = new WalletService();