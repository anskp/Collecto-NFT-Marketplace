const { ethers } = require('ethers');
const { prisma } = require('../src/config/database');

/**
 * Check balances for all user wallets
 * Usage: node scripts/check-balances.js [userId]
 */
async function checkBalances() {
  try {
    const userId = process.argv[2]; // Optional: check specific user

    // Connect to Hardhat node
    const provider = new ethers.JsonRpcProvider('http://127.0.0.1:8545');

    // Get wallets from database
    const whereClause = userId ? { userId } : {};
    const wallets = await prisma.wallet.findMany({
      where: whereClause,
      include: {
        user: {
          select: {
            id: true,
            username: true,
            email: true,
          },
        },
      },
      orderBy: [
        { userId: 'asc' },
        { blockchain: 'asc' },
      ],
    });

    if (wallets.length === 0) {
      console.log('No wallets found');
      await prisma.$disconnect();
      return;
    }

    console.log('Wallet Balances');
    console.log('='.repeat(100));

    let currentUserId = null;

    for (const wallet of wallets) {
      // Print user header when switching users
      if (wallet.userId !== currentUserId) {
        if (currentUserId !== null) {
          console.log(''); // Empty line between users
        }
        console.log(`\n👤 User: ${wallet.user.username} (${wallet.user.email})`);
        console.log('-'.repeat(100));
        currentUserId = wallet.userId;
      }

      let balance = '0';
      let symbol = '';

      if (wallet.blockchain === 'ethereum') {
        try {
          const balanceWei = await provider.getBalance(wallet.address);
          balance = ethers.formatEther(balanceWei);
          symbol = 'ETH';
        } catch (error) {
          balance = 'Error fetching';
          symbol = 'ETH';
        }
      } else if (wallet.blockchain === 'solana') {
        balance = 'N/A (Solana not connected)';
        symbol = 'SOL';
      }

      const statusIcon = wallet.isActive ? '✅' : '⭕';
      console.log(`${statusIcon} ${wallet.blockchain.toUpperCase().padEnd(10)} | ${wallet.address} | ${balance} ${symbol}`);
    }

    console.log('\n' + '='.repeat(100));
    console.log(`Total wallets: ${wallets.length}`);

    await prisma.$disconnect();
  } catch (error) {
    console.error('Error:', error.message);
    await prisma.$disconnect();
    process.exit(1);
  }
}

checkBalances();
