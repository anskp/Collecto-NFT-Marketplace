const { prisma } = require('../src/config/database');

async function listWallets() {
  try {
    const wallets = await prisma.wallet.findMany({
      include: {
        user: {
          select: {
            id: true,
            username: true,
            email: true,
          },
        },
      },
    });

    console.log('User Wallets:');
    console.log('='.repeat(80));
    wallets.forEach(wallet => {
      console.log(`User ID: ${wallet.userId} (${wallet.user.username})`);
      console.log(`Wallet ID: ${wallet.id}`);
      console.log(`Blockchain: ${wallet.blockchain}`);
      console.log(`Address: ${wallet.address}`);
      console.log('-'.repeat(80));
    });

    await prisma.$disconnect();
  } catch (error) {
    console.error('Error:', error.message);
    await prisma.$disconnect();
    process.exit(1);
  }
}

listWallets();
