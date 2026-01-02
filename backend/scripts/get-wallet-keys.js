/**
 * Utility script to retrieve and decrypt wallet private keys from database
 * 
 * Usage: node scripts/get-wallet-keys.js <userId> [walletId]
 * 
 * WARNING: This script decrypts sensitive wallet data. Use only for recovery purposes.
 */

require('dotenv').config({ path: '.env' });
const { prisma } = require('../src/config/database');
const { decrypt } = require('../src/utils/encryption.util');

async function getWalletKeys(userId, walletId = null) {
  try {
    console.log('🔍 Retrieving wallet keys...\n');

    // Build query
    const where = { userId };
    if (walletId) {
      where.id = walletId;
    }

    // Get wallets from database
    const wallets = await prisma.wallet.findMany({
      where,
      select: {
        id: true,
        address: true,
        blockchain: true,
        encryptedKey: true,
        createdAt: true,
      },
    });

    if (wallets.length === 0) {
      console.log('❌ No wallets found for this user');
      return;
    }

    console.log(`✅ Found ${wallets.length} wallet(s)\n`);
    console.log('='.repeat(60));

    // Decrypt and display each wallet
    for (const wallet of wallets) {
      console.log(`\n📦 Wallet ID: ${wallet.id}`);
      console.log(`📍 Address: ${wallet.address}`);
      console.log(`⛓️  Blockchain: ${wallet.blockchain}`);
      console.log(`📅 Created: ${wallet.createdAt}`);

      if (wallet.encryptedKey) {
        try {
          const privateKey = decrypt(wallet.encryptedKey);
          console.log(`🔑 Private Key: ${privateKey}`);
        } catch (error) {
          console.log(`❌ Failed to decrypt: ${error.message}`);
        }
      } else {
        console.log('⚠️  No encrypted key stored (external wallet)');
      }

      console.log('-'.repeat(60));
    }

    console.log('\n⚠️  WARNING: Keep these private keys secure!');
    console.log('⚠️  Never share or commit private keys to version control!\n');

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Get command line arguments
const args = process.argv.slice(2);

if (args.length === 0) {
  console.log('Usage: node scripts/get-wallet-keys.js <userId> [walletId]');
  console.log('\nExample:');
  console.log('  node scripts/get-wallet-keys.js user-123');
  console.log('  node scripts/get-wallet-keys.js user-123 wallet-456');
  process.exit(1);
}

const [userId, walletId] = args;
getWalletKeys(userId, walletId);

