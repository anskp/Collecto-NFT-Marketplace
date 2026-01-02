const { prisma } = require('../src/config/database');

async function checkNFTs() {
  try {
    console.log('Checking NFTs in database...\n');

    // Try to get all NFTs
    const nfts = await prisma.nFT.findMany({
      include: {
        collection: {
          select: {
            name: true,
            symbol: true,
            contractAddress: true,
          },
        },
        owner: {
          select: {
            id: true,
            username: true,
          },
        },
      },
    });

    console.log(`Found ${nfts.length} NFTs in database:\n`);
    console.log('='.repeat(100));

    nfts.forEach((nft, index) => {
      console.log(`\n${index + 1}. NFT ID: ${nft.id}`);
      console.log(`   Token ID: ${nft.tokenId}`);
      console.log(`   Collection: ${nft.collection.name} (${nft.collection.symbol})`);
      console.log(`   Owner: ${nft.owner.username} (${nft.ownerId})`);
      console.log(`   Metadata: ${nft.metadata ? 'Yes' : 'No'}`);
      if (nft.metadata && nft.metadata.name) {
        console.log(`   Name: ${nft.metadata.name}`);
      }
      console.log(`   Created: ${nft.createdAt}`);
    });

    console.log('\n' + '='.repeat(100));

    await prisma.$disconnect();
  } catch (error) {
    console.error('Error:', error.message);
    console.error('Stack:', error.stack);
    await prisma.$disconnect();
    process.exit(1);
  }
}

checkNFTs();
