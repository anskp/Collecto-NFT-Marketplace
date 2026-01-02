const { ethers } = require('ethers');
const { prisma } = require('../src/config/database');

/**
 * Fund a user's Ethereum wallet with test ETH from Hardhat's default account
 * Usage: node scripts/fund-wallet.js <userId> <amount>
 */
async function fundWallet() {
  try {
    const userId = process.argv[2];
    const amount = process.argv[3] || '10'; // Default 10 ETH

    if (!userId) {
      console.error('Usage: node scripts/fund-wallet.js <userId> <amount>');
      process.exit(1);
    }

    // Connect to local Hardhat node
    const provider = new ethers.JsonRpcProvider('http://127.0.0.1:8545');
    
    // Get Hardhat's first account (has 10000 ETH)
    const funder = await provider.getSigner(0);
    const funderAddress = await funder.getAddress();
    
    console.log(`Funder address: ${funderAddress}`);
    
    // Get user's Ethereum wallet from database
    const wallet = await prisma.wallet.findFirst({
      where: {
        userId: parseInt(userId),
        blockchain: 'ethereum',
      },
    });

    if (!wallet) {
      console.error(`No Ethereum wallet found for user ${userId}`);
      process.exit(1);
    }

    console.log(`Target wallet: ${wallet.address}`);
    
    // Check current balance
    const currentBalance = await provider.getBalance(wallet.address);
    console.log(`Current balance: ${ethers.formatEther(currentBalance)} ETH`);

    // Send ETH
    console.log(`Sending ${amount} ETH...`);
    const tx = await funder.sendTransaction({
      to: wallet.address,
      value: ethers.parseEther(amount),
    });

    console.log(`Transaction hash: ${tx.hash}`);
    await tx.wait();
    
    // Check new balance
    const newBalance = await provider.getBalance(wallet.address);
    console.log(`New balance: ${ethers.formatEther(newBalance)} ETH`);
    console.log('✅ Wallet funded successfully!');

    await prisma.$disconnect();
  } catch (error) {
    console.error('Error funding wallet:', error.message);
    await prisma.$disconnect();
    process.exit(1);
  }
}

fundWallet();
