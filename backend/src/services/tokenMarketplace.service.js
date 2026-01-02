const { ethers } = require('ethers');
const { logger } = require('../utils/logger.util');
const contracts = require('../contracts.json');
const TokenMarketplaceABI = require('../abis/TokenMarketplace.json');

class TokenMarketplaceService {
  constructor() {
    this.provider = new ethers.JsonRpcProvider(process.env.ETH_RPC_URL || 'http://127.0.0.1:8545');
    this.tokenMarketplace = new ethers.Contract(
      contracts.TokenMarketplace,
      TokenMarketplaceABI,
      this.provider
    );
  }

  /**
   * Get signer from private key
   */
  getSigner(privateKey) {
    return new ethers.Wallet(privateKey, this.provider);
  }

  /**
   * Create a token listing
   */
  async createTokenListing(params) {
    const { tokenContractAddress, amount, pricePerToken, sellerPrivateKey } = params;

    try {
      const signer = this.getSigner(sellerPrivateKey);
      const marketplaceWithSigner = this.tokenMarketplace.connect(signer);

      // First, approve the marketplace to transfer tokens
      const TokenABI = require('../abis/Token.json');
      const tokenContract = new ethers.Contract(tokenContractAddress, TokenABI, signer);
      
      // Check current allowance
      const sellerAddress = await signer.getAddress();
      const marketplaceAddress = await this.tokenMarketplace.getAddress();
      const currentAllowance = await tokenContract.allowance(sellerAddress, marketplaceAddress);
      
      if (currentAllowance < BigInt(amount)) {
        logger.info('Approving marketplace for token transfer', { amount, marketplaceAddress });
        const approveTx = await tokenContract.approve(marketplaceAddress, amount);
        await approveTx.wait(); // Wait for approval to complete
        logger.info('Marketplace approved for tokens', { amount });
      }

      // Convert price to wei
      const priceInWei = ethers.parseEther(pricePerToken.toString());

      // Create listing (get fresh nonce after approval)
      const currentNonce = await signer.getNonce();
      const tx = await marketplaceWithSigner.createListing(
        tokenContractAddress,
        amount,
        priceInWei,
        { nonce: currentNonce }
      );

      const receipt = await tx.wait();

      // Get listing ID from event
      const event = receipt.logs.find(log => {
        try {
          const parsed = marketplaceWithSigner.interface.parseLog(log);
          return parsed.name === 'TokenListingCreated';
        } catch {
          return false;
        }
      });

      if (!event) {
        throw new Error('TokenListingCreated event not found');
      }

      const parsedEvent = marketplaceWithSigner.interface.parseLog(event);
      const listingId = parsedEvent.args.listingId.toString();

      logger.info('Token listing created', {
        listingId,
        tokenContractAddress,
        amount,
        pricePerToken,
        txHash: receipt.hash
      });

      return {
        listingId,
        transactionHash: receipt.hash,
        blockNumber: receipt.blockNumber
      };
    } catch (error) {
      logger.error('Create token listing error', { error: error.message });
      throw error;
    }
  }

  /**
   * Cancel a token listing
   */
  async cancelTokenListing(params) {
    const { listingId, sellerPrivateKey } = params;

    try {
      const signer = this.getSigner(sellerPrivateKey);
      const marketplaceWithSigner = this.tokenMarketplace.connect(signer);

      const tx = await marketplaceWithSigner.cancelListing(listingId);
      const receipt = await tx.wait();

      logger.info('Token listing cancelled', {
        listingId,
        txHash: receipt.hash
      });

      return {
        transactionHash: receipt.hash,
        blockNumber: receipt.blockNumber
      };
    } catch (error) {
      logger.error('Cancel token listing error', { error: error.message });
      throw error;
    }
  }

  /**
   * Buy tokens from marketplace
   */
  async buyTokens(params) {
    const { listingId, amount, buyerPrivateKey } = params;

    try {
      const signer = this.getSigner(buyerPrivateKey);
      const marketplaceWithSigner = this.tokenMarketplace.connect(signer);

      // Get listing details to calculate total price
      const listing = await marketplaceWithSigner.getListing(listingId);
      
      if (!listing.active) {
        throw new Error('Listing is not active');
      }

      if (amount > listing.amount) {
        throw new Error('Amount exceeds available tokens');
      }

      // Calculate total price
      const totalPrice = listing.pricePerToken * BigInt(amount);

      // Buy tokens
      const tx = await marketplaceWithSigner.buyTokens(listingId, amount, {
        value: totalPrice
      });

      const receipt = await tx.wait();

      logger.info('Tokens purchased', {
        listingId,
        amount,
        totalPrice: ethers.formatEther(totalPrice),
        txHash: receipt.hash
      });

      return {
        transactionHash: receipt.hash,
        blockNumber: receipt.blockNumber,
        totalPrice: ethers.formatEther(totalPrice)
      };
    } catch (error) {
      logger.error('Buy tokens error', { error: error.message });
      throw error;
    }
  }

  /**
   * Update token listing
   */
  async updateTokenListing(params) {
    const { listingId, newAmount, newPricePerToken, sellerPrivateKey } = params;

    try {
      const signer = this.getSigner(sellerPrivateKey);
      const marketplaceWithSigner = this.tokenMarketplace.connect(signer);

      const priceInWei = ethers.parseEther(newPricePerToken.toString());

      const tx = await marketplaceWithSigner.updateListing(listingId, newAmount, priceInWei);
      const receipt = await tx.wait();

      logger.info('Token listing updated', {
        listingId,
        newAmount,
        newPricePerToken,
        txHash: receipt.hash
      });

      return {
        transactionHash: receipt.hash,
        blockNumber: receipt.blockNumber
      };
    } catch (error) {
      logger.error('Update token listing error', { error: error.message });
      throw error;
    }
  }

  /**
   * Get token listing details from blockchain
   */
  async getTokenListing(listingId) {
    try {
      const listing = await this.tokenMarketplace.getListing(listingId);

      return {
        listingId: listing.listingId.toString(),
        tokenContract: listing.tokenContract,
        seller: listing.seller,
        amount: listing.amount.toString(),
        pricePerToken: ethers.formatEther(listing.pricePerToken),
        active: listing.active,
        createdAt: new Date(Number(listing.createdAt) * 1000)
      };
    } catch (error) {
      logger.error('Get token listing error', { error: error.message });
      throw error;
    }
  }

  /**
   * Get platform fee
   */
  async getPlatformFee() {
    try {
      const feeBps = await this.tokenMarketplace.platformFeeBps();
      return Number(feeBps) / 100; // Convert basis points to percentage
    } catch (error) {
      logger.error('Get platform fee error', { error: error.message });
      throw error;
    }
  }
}

module.exports = new TokenMarketplaceService();
