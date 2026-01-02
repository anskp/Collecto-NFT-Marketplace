require('dotenv').config();

// Platform Configuration
const PLATFORM_CONFIG = {
  FEE_PERCENTAGE: parseFloat(process.env.PLATFORM_FEE_PERCENTAGE) || 2.5,
  MIN_LISTING_PRICE: parseFloat(process.env.MIN_LISTING_PRICE) || 0.001,
  MAX_LISTING_PRICE: parseFloat(process.env.MAX_LISTING_PRICE) || 1000,
};

// Blockchain Networks
const BLOCKCHAIN_NETWORKS = {
  ETHEREUM: 'ethereum',
  SOLANA: 'solana',
};

// NFT Status
const NFT_STATUS = {
  MINTING: 'minting',
  MINTED: 'minted',
  IN_VAULT: 'in_vault',
  LISTED: 'listed',
  SOLD: 'sold',
  WITHDRAWN: 'withdrawn',
  FAILED: 'failed',
};

// Transaction Types
const TRANSACTION_TYPES = {
  MINT: 'mint',
  LIST: 'list',
  BUY: 'buy',
  CANCEL_LISTING: 'cancel_listing',
  WITHDRAW: 'withdraw',
  TRANSFER: 'transfer',
};

// Transaction Status
const TRANSACTION_STATUS = {
  PENDING: 'pending',
  PROCESSING: 'processing',
  COMPLETED: 'completed',
  FAILED: 'failed',
  CANCELLED: 'cancelled',
};

// Wallet Types
const WALLET_TYPES = {
  METAMASK: 'metamask',
  PHANTOM: 'phantom',
  PROGRAMMATIC: 'programmatic',
  EXTERNAL: 'external',
};

// Listing Status
const LISTING_STATUS = {
  ACTIVE: 'active',
  SOLD: 'sold',
  CANCELLED: 'cancelled',
  EXPIRED: 'expired',
};

// User Roles
const USER_ROLES = {
  USER: 'user',
  ADMIN: 'admin',
  MODERATOR: 'moderator',
};

// Audit Log Actions
const AUDIT_ACTIONS = {
  USER_REGISTERED: 'user_registered',
  WALLET_CREATED: 'wallet_created',
  WALLET_CONNECTED: 'wallet_connected',
  NFT_MINTED: 'nft_minted',
  NFT_LISTED: 'nft_listed',
  NFT_PURCHASED: 'nft_purchased',
  NFT_WITHDRAWN: 'nft_withdrawn',
  LISTING_CANCELLED: 'listing_cancelled',
  ADMIN_ACTION: 'admin_action',
};

// Response Messages
const MESSAGES = {
  SUCCESS: {
    WALLET_CREATED: 'Wallet created successfully',
    NFT_MINTED: 'NFT minted successfully',
    NFT_LISTED: 'NFT listed successfully',
    NFT_PURCHASED: 'NFT purchased successfully',
    NFT_WITHDRAWN: 'NFT withdrawn successfully',
    LISTING_CANCELLED: 'Listing cancelled successfully',
  },
  ERROR: {
    WALLET_EXISTS: 'Wallet already exists for this user',
    WALLET_NOT_FOUND: 'Wallet not found',
    NFT_NOT_FOUND: 'NFT not found',
    LISTING_NOT_FOUND: 'Listing not found',
    INSUFFICIENT_FUNDS: 'Insufficient funds',
    UNAUTHORIZED: 'Unauthorized access',
    INVALID_ADDRESS: 'Invalid wallet address',
    MINT_FAILED: 'Failed to mint NFT',
    TRANSACTION_FAILED: 'Transaction failed',
    ALREADY_LISTED: 'NFT is already listed',
    NOT_OWNER: 'You are not the owner of this NFT',
    INVALID_PRICE: 'Invalid listing price',
  },
};

// Validation Rules
const VALIDATION = {
  ETHEREUM_ADDRESS_REGEX: /^0x[a-fA-F0-9]{40}$/,
  SOLANA_ADDRESS_LENGTH: 44,
  MIN_PASSWORD_LENGTH: 8,
  MAX_PASSWORD_LENGTH: 128,
  MIN_USERNAME_LENGTH: 3,
  MAX_USERNAME_LENGTH: 30,
};

// Rate Limiting
const RATE_LIMITS = {
  WINDOW_MS: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 900000, // 15 minutes
  MAX_REQUESTS: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
};

module.exports = {
  PLATFORM_CONFIG,
  BLOCKCHAIN_NETWORKS,
  NFT_STATUS,
  TRANSACTION_TYPES,
  TRANSACTION_STATUS,
  WALLET_TYPES,
  LISTING_STATUS,
  USER_ROLES,
  AUDIT_ACTIONS,
  MESSAGES,
  VALIDATION,
  RATE_LIMITS,
};