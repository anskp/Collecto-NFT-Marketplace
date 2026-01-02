const { ethers } = require('ethers');
const { Keypair } = require('@solana/web3.js');
const CryptoJS = require('crypto-js');
const bip39 = require('bip39');

class PlatformVaultService {
  constructor() {
    this.ethProvider = null;
    this.solanaKeypair = null;
    this.encryptionKey = process.env.ENCRYPTION_KEY;
    
    if (!this.encryptionKey) {
      throw new Error('ENCRYPTION_KEY environment variable is required');
    }
  }

  /**
   * Initialize platform vault with master wallets
   */
  async initializeVault() {
    try {
      // Generate or load platform ETH wallet
      await this.initializeETHWallet();
      
      // Generate or load platform Solana wallet
      await this.initializeSolanaWallet();
      
      console.log('✅ Platform vault initialized successfully');
      return {
        ethAddress: this.ethProvider?.address,
        solanaAddress: this.solanaKeypair?.publicKey?.toString(),
        status: 'initialized'
      };
    } catch (error) {
      console.error('❌ Failed to initialize platform vault:', error.message);
      throw error;
    }
  }

  /**
   * Initialize ETH wallet for platform
   */
  async initializeETHWallet() {
    try {
      // Check if platform private key exists in env
      const platformPrivateKey = process.env.ETH_PLATFORM_PRIVATE_KEY;
      
      if (platformPrivateKey) {
        // Use existing platform wallet
        this.ethProvider = new ethers.Wallet(platformPrivateKey);
        console.log('📱 Using existing ETH platform wallet:', this.ethProvider.address);
      } else {
        // Generate new platform wallet
        const wallet = ethers.Wallet.createRandom();
        this.ethProvider = wallet;
        console.log('🆕 Generated new ETH platform wallet:', wallet.address);
        console.log('⚠️  IMPORTANT: Save this private key to ETH_PLATFORM_PRIVATE_KEY in .env:', wallet.privateKey);
      }
      
      return this.ethProvider;
    } catch (error) {
      console.error('❌ Failed to initialize ETH wallet:', error.message);
      throw error;
    }
  }

  /**
   * Initialize Solana wallet for platform
   */
  async initializeSolanaWallet() {
    try {
      // Check if platform private key exists in env
      const platformPrivateKey = process.env.SOLANA_PLATFORM_PRIVATE_KEY;
      
      if (platformPrivateKey) {
        // Use existing platform wallet
        const privateKeyBytes = Buffer.from(platformPrivateKey, 'base64');
        this.solanaKeypair = Keypair.fromSecretKey(privateKeyBytes);
        console.log('📱 Using existing Solana platform wallet:', this.solanaKeypair.publicKey.toString());
      } else {
        // Generate new platform wallet
        this.solanaKeypair = Keypair.generate();
        const privateKeyBase64 = Buffer.from(this.solanaKeypair.secretKey).toString('base64');
        console.log('🆕 Generated new Solana platform wallet:', this.solanaKeypair.publicKey.toString());
        console.log('⚠️  IMPORTANT: Save this private key to SOLANA_PLATFORM_PRIVATE_KEY in .env:', privateKeyBase64);
      }
      
      return this.solanaKeypair;
    } catch (error) {
      console.error('❌ Failed to initialize Solana wallet:', error.message);
      throw error;
    }
  }

  /**
   * Generate user wallets (ETH + Solana)
   */
  async generateUserWallets(userId) {
    try {
      // Generate mnemonic for user
      const mnemonic = bip39.generateMnemonic();
      
      // Generate ETH wallet from mnemonic
      const ethWallet = ethers.HDNodeWallet.fromMnemonic(ethers.Mnemonic.fromPhrase(mnemonic));
      
      // Generate Solana wallet from mnemonic
      const seed = bip39.mnemonicToSeedSync(mnemonic);
      const solanaKeypair = Keypair.fromSeed(seed.slice(0, 32));
      
      // Encrypt private keys
      const encryptedETHPrivateKey = this.encryptPrivateKey(ethWallet.privateKey);
      const encryptedSolanaPrivateKey = this.encryptPrivateKey(Buffer.from(solanaKeypair.secretKey).toString('base64'));
      
      return {
        userId,
        mnemonic,
        eth: {
          address: ethWallet.address,
          privateKey: encryptedETHPrivateKey,
          blockchain: 'ethereum',
          network: 'sepolia'
        },
        solana: {
          address: solanaKeypair.publicKey.toString(),
          privateKey: encryptedSolanaPrivateKey,
          blockchain: 'solana',
          network: 'devnet'
        }
      };
    } catch (error) {
      console.error('❌ Failed to generate user wallets:', error.message);
      throw error;
    }
  }

  /**
   * Encrypt private key
   */
  encryptPrivateKey(privateKey) {
    try {
      return CryptoJS.AES.encrypt(privateKey, this.encryptionKey).toString();
    } catch (error) {
      console.error('❌ Failed to encrypt private key:', error.message);
      throw error;
    }
  }

  /**
   * Decrypt private key
   */
  decryptPrivateKey(encryptedPrivateKey) {
    try {
      const bytes = CryptoJS.AES.decrypt(encryptedPrivateKey, this.encryptionKey);
      return bytes.toString(CryptoJS.enc.Utf8);
    } catch (error) {
      console.error('❌ Failed to decrypt private key:', error.message);
      throw error;
    }
  }

  /**
   * Get platform ETH address
   */
  getPlatformETHAddress() {
    return this.ethProvider?.address;
  }

  /**
   * Get platform Solana address
   */
  getPlatformSolanaAddress() {
    return this.solanaKeypair?.publicKey?.toString();
  }

  /**
   * Get platform ETH wallet (for transactions)
   */
  getPlatformETHWallet() {
    return this.ethProvider;
  }

  /**
   * Get platform Solana keypair (for transactions)
   */
  getPlatformSolanaKeypair() {
    return this.solanaKeypair;
  }

  /**
   * Validate wallet addresses
   */
  validateWalletAddress(address, blockchain) {
    try {
      if (blockchain === 'ethereum') {
        return ethers.isAddress(address);
      } else if (blockchain === 'solana') {
        // Basic Solana address validation (44 characters, base58)
        return address.length === 44 && /^[1-9A-HJ-NP-Za-km-z]+$/.test(address);
      }
      return false;
    } catch (error) {
      return false;
    }
  }

  /**
   * Get wallet balance (ETH)
   */
  async getETHBalance(address) {
    try {
      if (!this.ethProvider) {
        throw new Error('ETH provider not initialized');
      }
      
      const provider = new ethers.JsonRpcProvider(process.env.ETH_RPC_URL);
      const balance = await provider.getBalance(address);
      return ethers.formatEther(balance);
    } catch (error) {
      console.error('❌ Failed to get ETH balance:', error.message);
      throw error;
    }
  }

  /**
   * Get wallet balance (Solana)
   */
  async getSolanaBalance(address) {
    try {
      const { Connection, PublicKey } = require('@solana/web3.js');
      const connection = new Connection(process.env.SOLANA_RPC_URL);
      const publicKey = new PublicKey(address);
      const balance = await connection.getBalance(publicKey);
      return balance / 1e9; // Convert lamports to SOL
    } catch (error) {
      console.error('❌ Failed to get Solana balance:', error.message);
      throw error;
    }
  }
}

module.exports = new PlatformVaultService();
