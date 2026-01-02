const { ethers } = require('ethers');
const { Connection, Keypair, clusterApiUrl } = require('@solana/web3.js');
require('dotenv').config();

// Ethereum Configuration
const ethConfig = {
  network: process.env.ETH_NETWORK || 'sepolia',
  chainId: parseInt(process.env.ETH_CHAIN_ID) || 11155111,
  rpcUrl: process.env.ETH_RPC_URL,
  nftContractAddress: process.env.ETH_NFT_CONTRACT_ADDRESS,
  vaultAddress: process.env.ETH_VAULT_ADDRESS,
};

// Initialize Ethereum Provider
let ethProvider;
let ethPlatformWallet;

try {
  ethProvider = new ethers.JsonRpcProvider(ethConfig.rpcUrl);
  
  if (process.env.ETH_PLATFORM_PRIVATE_KEY) {
    ethPlatformWallet = new ethers.Wallet(
      process.env.ETH_PLATFORM_PRIVATE_KEY,
      ethProvider
    );
    console.log('✅ Ethereum platform wallet initialized:', ethPlatformWallet.address);
  }
} catch (error) {
  console.error('❌ Error initializing Ethereum provider:', error.message);
}

// Solana Configuration
const solanaConfig = {
  network: process.env.SOLANA_NETWORK || 'devnet',
  rpcUrl: process.env.SOLANA_RPC_URL || clusterApiUrl('devnet'),
  programId: process.env.SOLANA_PROGRAM_ID,
};

// Initialize Solana Connection
let solanaConnection;
let solanaPlatformWallet;

try {
  solanaConnection = new Connection(solanaConfig.rpcUrl, 'confirmed');
  
  if (process.env.SOLANA_PLATFORM_PRIVATE_KEY) {
    // In production, use proper key management
    const secretKey = Uint8Array.from(
      Buffer.from(process.env.SOLANA_PLATFORM_PRIVATE_KEY, 'base64')
    );
    solanaPlatformWallet = Keypair.fromSecretKey(secretKey);
    console.log('✅ Solana platform wallet initialized:', solanaPlatformWallet.publicKey.toString());
  }
} catch (error) {
  console.error('❌ Error initializing Solana connection:', error.message);
}

// Helper function to check Ethereum network
const checkEthNetwork = async () => {
  try {
    const network = await ethProvider.getNetwork();
    console.log(`✅ Connected to Ethereum network: ${network.name} (Chain ID: ${network.chainId})`);
    return network;
  } catch (error) {
    console.error('❌ Error checking Ethereum network:', error.message);
    return null;
  }
};

// Helper function to check Solana network
const checkSolanaNetwork = async () => {
  try {
    const version = await solanaConnection.getVersion();
    console.log(`✅ Connected to Solana network: ${solanaConfig.network}`, version);
    return version;
  } catch (error) {
    console.error('❌ Error checking Solana network:', error.message);
    return null;
  }
};

// Get Ethereum gas price
const getEthGasPrice = async () => {
  try {
    const feeData = await ethProvider.getFeeData();
    return {
      gasPrice: feeData.gasPrice,
      maxFeePerGas: feeData.maxFeePerGas,
      maxPriorityFeePerGas: feeData.maxPriorityFeePerGas
    };
  } catch (error) {
    console.error('Error getting gas price:', error.message);
    return null;
  }
};

module.exports = {
  // Ethereum
  ethProvider,
  ethPlatformWallet,
  ethConfig,
  checkEthNetwork,
  getEthGasPrice,
  
  // Solana
  solanaConnection,
  solanaPlatformWallet,
  solanaConfig,
  checkSolanaNetwork,
  
  // Utilities
  ethers,
};