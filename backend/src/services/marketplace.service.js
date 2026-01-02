const { ethers } = require('ethers');
const { logger } = require('../utils/logger.util');
const contracts = require('../contracts.json');
const MarketplaceABI = require('../abis/Marketplace.json');

class MarketplaceService {
  constructor() {
    this.provider = new ethers.JsonRpcProvider(process.env.ETH_RPC_URL || 'http://127.0.0.1:8545');
    this.marketplace = new ethers.Contract(
      contracts.Marketplace,
      MarketplaceABI,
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
   * Create a listing on the marketplace
   */
  async createListing(params) {
    const { nftContractAddress, tokenId, price, sellerPrivateKey } = params;

    try {
      const signer = this.getSigner(sellerPrivateKey);
      const marketplaceWithSigner = this.marketplace.connect(signer);

      // First, approve the marketplace to transfer the NFT
      const NFTABI = require('../abis/NFT.json');
      const nftContract = new ethers.Contract(nftContractAddress, NFTABI, signer);
      
      // Check if already approved
      const approvedAddress = await nftContract.getApproved(tokenId);
      const marketplaceAddress = await this.marketplace.getAddress();
      
      if (approvedAddress.toLowerCase() !== marketplaceAddress.toLowerCase()) {
        logger.info('Approving marketplace for NFT transfer', { tokenId, marketplaceAddress });
        const approveTx = await nftContract.approve(marketplaceAddress, tokenId);
        await approveTx.wait(); // Wait for approval to complete
        logger.info('Marketplace approved for NFT', { tokenId });
      }

      // Convert price to wei
      const priceInWei = ethers.parseEther(price.toString());

      // Create listing (get fresh nonce after approval)
      const currentNonce = await signer.getNonce();
      const tx = await marketplaceWithSigner.createListing(
        nftContractAddress,
        tokenId,
        priceInWei,
        { nonce: currentNonce }
      );

      const receipt = await tx.wait();

      // Get listing ID from event
      const event = receipt.logs.find(log => {
        try {
          const parsed = marketplaceWithSigner.interface.parseLog(log);
          return parsed.name === 'ListingCreated';
        } catch {
          return false;
        }
      });

      if (!event) {
        throw new Error('ListingCreated event not found');
      }

      const parsedEvent = marketplaceWithSigner.interface.parseLog(event);
      const listingId = parsedEvent.args.listingId.toString();

      logger.info('Listing created', {
        listingId,
        nftContractAddress,
        tokenId,
        price,
        txHash: receipt.hash
      });

      return {
        listingId,
        transactionHash: receipt.hash,
        blockNumber: receipt.blockNumber
      };
    } catch (error) {
      logger.error('Create listing error', { error: error.message });
      throw error;
    }
  }

  /**
   * Cancel a listing
   */
  async cancelListing(params) {
    const { listingId, sellerPrivateKey } = params;

    try {
      const signer = this.getSigner(sellerPrivateKey);
      const marketplaceWithSigner = this.marketplace.connect(signer);

      const tx = await marketplaceWithSigner.cancelListing(listingId);
      const receipt = await tx.wait();

      logger.info('Listing cancelled', {
        listingId,
        txHash: receipt.hash
      });

      return {
        transactionHash: receipt.hash,
        blockNumber: receipt.blockNumber
      };
    } catch (error) {
      logger.error('Cancel listing error', { error: error.message });
      throw error;
    }
  }

  /**
   * Buy an NFT from marketplace
   */
  async buyNFT(params) {
    const { listingId, buyerPrivateKey } = params;

    try {
      const signer = this.getSigner(buyerPrivateKey);
      const marketplaceWithSigner = this.marketplace.connect(signer);

      // Get listing details to know the price
      const listing = await marketplaceWithSigner.getListing(listingId);
      
      if (!listing.active) {
        throw new Error('Listing is not active');
      }

      // Buy NFT
      const tx = await marketplaceWithSigner.buyNFT(listingId, {
        value: listing.price
      });

      const receipt = await tx.wait();

      logger.info('NFT purchased', {
        listingId,
        price: ethers.formatEther(listing.price),
        txHash: receipt.hash
      });

      return {
        transactionHash: receipt.hash,
        blockNumber: receipt.blockNumber,
        price: ethers.formatEther(listing.price)
      };
    } catch (error) {
      logger.error('Buy NFT error', { error: error.message });
      throw error;
    }
  }

  /**
   * Get listing details from blockchain
   */
  async getListing(listingId) {
    try {
      const listing = await this.marketplace.getListing(listingId);

      return {
        listingId: listing.listingId.toString(),
        nftContract: listing.nftContract,
        tokenId: listing.tokenId.toString(),
        seller: listing.seller,
        price: ethers.formatEther(listing.price),
        active: listing.active,
        createdAt: new Date(Number(listing.createdAt) * 1000)
      };
    } catch (error) {
      logger.error('Get listing error', { error: error.message });
      throw error;
    }
  }

  /**
   * Check if NFT is listed
   */
  async isListed(nftContractAddress, tokenId) {
    try {
      const isListed = await this.marketplace.isListed(nftContractAddress, tokenId);
      return isListed;
    } catch (error) {
      logger.error('Check listing error', { error: error.message });
      throw error;
    }
  }

  /**
   * Get platform fee
   */
  async getPlatformFee() {
    try {
      const feeBps = await this.marketplace.platformFeeBps();
      return Number(feeBps) / 100; // Convert basis points to percentage
    } catch (error) {
      logger.error('Get platform fee error', { error: error.message });
      throw error;
    }
  }
}

module.exports = new MarketplaceService();
