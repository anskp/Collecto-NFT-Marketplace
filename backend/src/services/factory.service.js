const { ethers } = require('ethers');
const { logger } = require('../utils/logger.util');
const contracts = require('../contracts.json');
const CollectionFactoryABI = require('../abis/CollectionFactory.json');
const TokenFactoryABI = require('../abis/TokenFactory.json');
const NFTABI = require('../abis/NFT.json');
const TokenABI = require('../abis/Token.json');

class FactoryService {
  constructor() {
    this.provider = new ethers.JsonRpcProvider(process.env.ETH_RPC_URL || 'http://127.0.0.1:8545');
    this.collectionFactory = new ethers.Contract(
      contracts.CollectionFactory,
      CollectionFactoryABI,
      this.provider
    );
    this.tokenFactory = new ethers.Contract(
      contracts.TokenFactory,
      TokenFactoryABI,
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
   * Create a new NFT collection
   */
  async createCollection(params) {
    const { name, symbol, description, image, maxSupply, mintPrice, creatorPrivateKey } = params;

    try {
      const signer = this.getSigner(creatorPrivateKey);
      const factoryWithSigner = this.collectionFactory.connect(signer);

      // Get creation fee
      const creationFee = await factoryWithSigner.collectionCreationFee();

      // Create collection
      const tx = await factoryWithSigner.createCollection(
        name,
        symbol,
        description,
        image,
        maxSupply,
        ethers.parseEther(mintPrice.toString()),
        {
          value: creationFee
        }
      );

      const receipt = await tx.wait();

      // Get collection address from event
      const event = receipt.logs.find(log => {
        try {
          const parsed = factoryWithSigner.interface.parseLog(log);
          return parsed.name === 'CollectionCreated';
        } catch {
          return false;
        }
      });

      const parsedEvent = factoryWithSigner.interface.parseLog(event);
      const collectionAddress = parsedEvent.args.collectionAddress;

      logger.info('Collection created', {
        collectionAddress,
        txHash: receipt.hash
      });

      return {
        collectionAddress,
        transactionHash: receipt.hash,
        blockNumber: receipt.blockNumber
      };
    } catch (error) {
      logger.error('Create collection error', { error: error.message });
      throw error;
    }
  }

  /**
   * Create a new RWA token
   */
  async createToken(params) {
    const { name, symbol, initialSupply, creatorPrivateKey } = params;

    try {
      const signer = this.getSigner(creatorPrivateKey);
      const factoryWithSigner = this.tokenFactory.connect(signer);

      // Get creation fee
      const creationFee = await factoryWithSigner.tokenCreationFee();

      // Create token
      const tx = await factoryWithSigner.createToken(
        name,
        symbol,
        initialSupply,
        {
          value: creationFee
        }
      );

      const receipt = await tx.wait();

      // Get token address from event
      const event = receipt.logs.find(log => {
        try {
          const parsed = factoryWithSigner.interface.parseLog(log);
          return parsed.name === 'TokenCreated';
        } catch {
          return false;
        }
      });

      const parsedEvent = factoryWithSigner.interface.parseLog(event);
      const tokenAddress = parsedEvent.args.tokenAddress;

      logger.info('Token created', {
        tokenAddress,
        txHash: receipt.hash
      });

      return {
        tokenAddress,
        transactionHash: receipt.hash,
        blockNumber: receipt.blockNumber
      };
    } catch (error) {
      logger.error('Create token error', { error: error.message });
      throw error;
    }
  }

  /**
   * Mint NFT in a collection
   */
  async mintNFT(params) {
    const { collectionAddress, to, tokenURI, creatorPrivateKey } = params;

    try {
      const signer = this.getSigner(creatorPrivateKey);
      const nftContract = new ethers.Contract(collectionAddress, NFTABI, signer);

      // Owner mint (free for collection owner)
      const tx = await nftContract.ownerMint(to, tokenURI);
      const receipt = await tx.wait();

      // Get token ID from event
      const event = receipt.logs.find(log => {
        try {
          const parsed = nftContract.interface.parseLog(log);
          return parsed.name === 'Mint';
        } catch {
          return false;
        }
      });

      const parsedEvent = nftContract.interface.parseLog(event);
      const tokenId = parsedEvent.args.tokenId.toString();

      logger.info('NFT minted', {
        collectionAddress,
        tokenId,
        txHash: receipt.hash
      });

      return {
        tokenId,
        transactionHash: receipt.hash,
        blockNumber: receipt.blockNumber
      };
    } catch (error) {
      logger.error('Mint NFT error', { error: error.message });
      throw error;
    }
  }

  /**
   * Get collection info
   */
  async getCollectionInfo(collectionAddress) {
    try {
      const nftContract = new ethers.Contract(collectionAddress, NFTABI, this.provider);

      const [name, symbol, maxSupply, mintPrice, totalSupply, creator] = await Promise.all([
        nftContract.name(),
        nftContract.symbol(),
        nftContract.maxSupply(),
        nftContract.mintPrice(),
        nftContract.totalSupply(),
        nftContract.creator()
      ]);

      return {
        name,
        symbol,
        maxSupply: maxSupply.toString(),
        mintPrice: ethers.formatEther(mintPrice),
        totalSupply: totalSupply.toString(),
        creator
      };
    } catch (error) {
      logger.error('Get collection info error', { error: error.message });
      throw error;
    }
  }

  /**
   * Get token info
   */
  async getTokenInfo(tokenAddress) {
    try {
      const tokenContract = new ethers.Contract(tokenAddress, TokenABI, this.provider);

      const [name, symbol, totalSupply, decimals] = await Promise.all([
        tokenContract.name(),
        tokenContract.symbol(),
        tokenContract.totalSupply(),
        tokenContract.decimals()
      ]);

      return {
        name,
        symbol,
        totalSupply: ethers.formatUnits(totalSupply, decimals),
        decimals: decimals.toString()
      };
    } catch (error) {
      logger.error('Get token info error', { error: error.message });
      throw error;
    }
  }

  /**
   * Get user's collections from factory
   */
  async getUserCollections(userAddress) {
    try {
      const collections = await this.collectionFactory.getUserCollections(userAddress);
      return collections;
    } catch (error) {
      logger.error('Get user collections error', { error: error.message });
      throw error;
    }
  }

  /**
   * Get user's tokens from factory
   */
  async getUserTokens(userAddress) {
    try {
      const tokens = await this.tokenFactory.getUserTokens(userAddress);
      return tokens;
    } catch (error) {
      logger.error('Get user tokens error', { error: error.message });
      throw error;
    }
  }
}

module.exports = new FactoryService();
