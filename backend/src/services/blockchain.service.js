const { ethers } = require('ethers');
const fs = require('fs');
const path = require('path');
const { ethProvider, ethPlatformWallet } = require('../config/blockchain');
const { logger } = require('../utils/logger.util');

// Load contract ABIs
const loadABI = (contractName) => {
  try {
    const abiPath = path.join(__dirname, '../../../contracts/abis', `${contractName}.json`);
    if (fs.existsSync(abiPath)) {
      return JSON.parse(fs.readFileSync(abiPath, 'utf8'));
    }
    logger.warn(`ABI file not found for ${contractName}`);
    return null;
  } catch (error) {
    logger.error(`Error loading ABI for ${contractName}`, { error: error.message });
    return null;
  }
};

// Contract ABIs
const NFT_COLLECTION_ABI = loadABI('NFTCollection');
const PLATFORM_VAULT_ABI = loadABI('PlatformVault');

class BlockchainService {
  constructor() {
    this.nftContract = null;
    this.vaultContract = null;
    this.initialized = false;
  }

  /**
   * Initialize contract instances
   */
  initializeContracts() {
    try {
      if (!process.env.ETH_NFT_CONTRACT_ADDRESS || !process.env.ETH_VAULT_ADDRESS) {
        logger.warn('Contract addresses not set in environment variables');
        return false;
      }

      if (!NFT_COLLECTION_ABI || !PLATFORM_VAULT_ABI) {
        logger.warn('Contract ABIs not loaded');
        return false;
      }

      // Initialize NFT Collection contract
      this.nftContract = new ethers.Contract(
        process.env.ETH_NFT_CONTRACT_ADDRESS,
        NFT_COLLECTION_ABI,
        ethPlatformWallet || ethProvider
      );

      // Initialize Platform Vault contract
      this.vaultContract = new ethers.Contract(
        process.env.ETH_VAULT_ADDRESS,
        PLATFORM_VAULT_ABI,
        ethPlatformWallet || ethProvider
      );

      this.initialized = true;
      logger.info('Smart contracts initialized', {
        nftContract: process.env.ETH_NFT_CONTRACT_ADDRESS,
        vaultContract: process.env.ETH_VAULT_ADDRESS,
      });

      return true;
    } catch (error) {
      logger.error('Error initializing contracts', { error: error.message });
      return false;
    }
  }

  /**
   * Check if contracts are initialized
   */
  ensureInitialized() {
    if (!this.initialized) {
      this.initializeContracts();
    }
    if (!this.initialized) {
      throw new Error('Smart contracts not initialized. Please configure contract addresses.');
    }
  }

  /**
   * Mint NFT to platform vault
   * @param {string} creatorAddress - Original creator address
   * @param {string} name - NFT name
   * @param {string} description - NFT description
   * @param {string} svgDataBase64 - Base64 encoded SVG data
   * @param {string} traitsJSON - JSON string of traits
   * @returns {object} - Transaction details
   */
  async mintNFT(creatorAddress, name, description, svgDataBase64, traitsJSON) {
    this.ensureInitialized();

    try {
      logger.info('Minting NFT', { name, creator: creatorAddress });

      // Get vault address
      const vaultAddress = await this.vaultContract.getAddress();

      // Mint NFT
      const tx = await this.nftContract.mintNFT(
        vaultAddress,
        creatorAddress,
        name,
        description,
        svgDataBase64,
        traitsJSON
      );

      logger.info('Mint transaction sent', { txHash: tx.hash });

      // Wait for confirmation
      const receipt = await tx.wait();

      // Get token ID from event
      const mintEvent = receipt.logs
        .map(log => {
          try {
            return this.nftContract.interface.parseLog(log);
          } catch {
            return null;
          }
        })
        .find(event => event && event.name === 'NFTMinted');

      const tokenId = mintEvent ? mintEvent.args[0].toString() : null;

      logger.info('NFT minted successfully', {
        txHash: receipt.hash,
        tokenId,
        gasUsed: receipt.gasUsed.toString(),
      });

      return {
        success: true,
        txHash: receipt.hash,
        tokenId,
        blockNumber: receipt.blockNumber,
        gasUsed: receipt.gasUsed.toString(),
      };
    } catch (error) {
      logger.error('Error minting NFT', { error: error.message, stack: error.stack });
      throw new Error(`Failed to mint NFT: ${error.message}`);
    }
  }

  /**
   * Record NFT ownership in vault
   * @param {string} tokenId - Token ID
   * @param {string} ownerAddress - Owner address
   */
  async recordNFTOwnership(tokenId, ownerAddress) {
    this.ensureInitialized();

    try {
      const nftContractAddress = await this.nftContract.getAddress();
      
      const tx = await this.vaultContract.recordNFTOwnership(
        nftContractAddress,
        tokenId,
        ownerAddress
      );

      const receipt = await tx.wait();

      logger.info('NFT ownership recorded', {
        tokenId,
        owner: ownerAddress,
        txHash: receipt.hash,
      });

      return {
        success: true,
        txHash: receipt.hash,
      };
    } catch (error) {
      logger.error('Error recording NFT ownership', { error: error.message });
      throw error;
    }
  }

  /**
   * Transfer NFT ownership within vault (for off-chain trades)
   * @param {string} tokenId - Token ID
   * @param {string} fromAddress - Current owner
   * @param {string} toAddress - New owner
   */
  async transferNFTInVault(tokenId, fromAddress, toAddress) {
    this.ensureInitialized();

    try {
      const nftContractAddress = await this.nftContract.getAddress();
      
      const tx = await this.vaultContract.transferNFTOwnership(
        nftContractAddress,
        tokenId,
        fromAddress,
        toAddress
      );

      const receipt = await tx.wait();

      logger.info('NFT ownership transferred in vault', {
        tokenId,
        from: fromAddress,
        to: toAddress,
        txHash: receipt.hash,
      });

      return {
        success: true,
        txHash: receipt.hash,
      };
    } catch (error) {
      logger.error('Error transferring NFT in vault', { error: error.message });
      throw error;
    }
  }

  /**
   * Withdraw NFT from vault to user's wallet
   * @param {string} tokenId - Token ID
   * @param {string} recipientAddress - Recipient address
   */
  async withdrawNFT(tokenId, recipientAddress) {
    this.ensureInitialized();

    try {
      const nftContractAddress = await this.nftContract.getAddress();
      
      const tx = await this.vaultContract.withdrawNFT(
        nftContractAddress,
        tokenId,
        recipientAddress
      );

      const receipt = await tx.wait();

      logger.info('NFT withdrawn from vault', {
        tokenId,
        recipient: recipientAddress,
        txHash: receipt.hash,
      });

      return {
        success: true,
        txHash: receipt.hash,
        blockNumber: receipt.blockNumber,
        gasUsed: receipt.gasUsed.toString(),
      };
    } catch (error) {
      logger.error('Error withdrawing NFT', { error: error.message });
      throw error;
    }
  }

  /**
   * Get NFT metadata from contract
   * @param {string} tokenId - Token ID
   */
  async getTokenMetadata(tokenId) {
    this.ensureInitialized();

    try {
      const metadata = await this.nftContract.getTokenMetadata(tokenId);
      
      return {
        name: metadata[0],
        description: metadata[1],
        traits: metadata[2],
        createdAt: Number(metadata[3]),
        creator: metadata[4],
      };
    } catch (error) {
      logger.error('Error getting token metadata', { error: error.message });
      throw error;
    }
  }

  /**
   * Get token URI
   * @param {string} tokenId - Token ID
   */
  async getTokenURI(tokenId) {
    this.ensureInitialized();

    try {
      return await this.nftContract.tokenURI(tokenId);
    } catch (error) {
      logger.error('Error getting token URI', { error: error.message });
      throw error;
    }
  }

  /**
   * Get token owner from blockchain
   * @param {string} tokenId - Token ID
   */
  async getTokenOwner(tokenId) {
    this.ensureInitialized();

    try {
      return await this.nftContract.ownerOf(tokenId);
    } catch (error) {
      logger.error('Error getting token owner', { error: error.message });
      throw error;
    }
  }

  /**
   * Get vault NFT owner (off-chain ownership)
   * @param {string} tokenId - Token ID
   */
  async getVaultNFTOwner(tokenId) {
    this.ensureInitialized();

    try {
      const nftContractAddress = await this.nftContract.getAddress();
      return await this.vaultContract.getNFTOwner(nftContractAddress, tokenId);
    } catch (error) {
      logger.error('Error getting vault NFT owner', { error: error.message });
      throw error;
    }
  }

  /**
   * Check if NFT is in vault
   * @param {string} tokenId - Token ID
   */
  async isNFTInVault(tokenId) {
    this.ensureInitialized();

    try {
      const nftContractAddress = await this.nftContract.getAddress();
      return await this.vaultContract.holdsNFT(nftContractAddress, tokenId);
    } catch (error) {
      logger.error('Error checking if NFT in vault', { error: error.message });
      return false;
    }
  }

  /**
   * Get total supply
   */
  async getTotalSupply() {
    this.ensureInitialized();

    try {
      const supply = await this.nftContract.totalSupply();
      return Number(supply);
    } catch (error) {
      logger.error('Error getting total supply', { error: error.message });
      throw error;
    }
  }

  /**
   * Get contract addresses
   */
  getContractAddresses() {
    return {
      nftContract: process.env.ETH_NFT_CONTRACT_ADDRESS,
      vaultContract: process.env.ETH_VAULT_ADDRESS,
    };
  }
}

// Export singleton instance
module.exports = new BlockchainService();