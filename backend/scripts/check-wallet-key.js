const { ethers } = require('ethers');
const { prisma } = require('../src/config/database');
const { decrypt } = require('../src/utils/encryption.util');

async function checkWalletKey() {
  try {
    const userId = process.argv[2] || 'cmhvp1s3b0000eg48yvben3iw'; // anas011

    // Get wallet from database
    const wallet = await prisma.wallet.findFirst({
      where: {
        userId,
        blockchain: 'ethereum',
      },
    });

    if (!wallet) {
      console.error('Wallet not found');
      process.exit(1);
    }

    console.log('Database wallet address:', wallet.address);
    console.log('Encrypted key exists:', !!wallet.encryptedKey);

    // Decrypt private key
    const privateKey = decrypt(wallet.encryptedKey);
    console.log('Private key decrypted successfully');

    // Derive address from private key
    const walletFromKey = new ethers.Wallet(privateKey);
    console.log('Derived address from key:', walletFromKey.address);

    // Check if they match
    if (wallet.address.toLowerCase() === walletFromKey.address.toLowerCase()) {
      console.log('✅ Addresses MATCH!');
    } else {
      console.log('❌ Addresses DO NOT MATCH!');
      console.log('This is the problem - the encrypted key does not match the stored address');
    }

    // Check balance on blockchain
    const provider = new ethers.JsonRpcProvider('http://127.0.0.1:8545');
    const dbAddressBalance = await provider.getBalance(wallet.address);
    const derivedAddressBalance = await provider.getBalance(walletFromKey.address);

    console.log('\nBalances:');
    console.log('DB address balance:', ethers.formatEther(dbAddressBalance), 'ETH');
    console.log('Derived address balance:', ethers.formatEther(derivedAddressBalance), 'ETH');

    await prisma.$disconnect();
  } catch (error) {
    console.error('Error:', error.message);
    await prisma.$disconnect();
    process.exit(1);
  }
}

checkWalletKey();
