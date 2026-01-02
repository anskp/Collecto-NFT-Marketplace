const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function verifyDbTransaction(txHash) {
  console.log('💾 Checking Database Record');
  console.log('===========================\n');
  
  const tx = await prisma.tokenTransaction.findFirst({
    where: { txHash },
    include: {
      token: true,
      buyer: { select: { username: true, id: true } },
      seller: { select: { username: true, id: true } }
    }
  });
  
  if (!tx) {
    console.log('❌ Transaction not found in database');
    return;
  }
  
  console.log('✅ Transaction Found:');
  console.log('  ID:', tx.id);
  console.log('  Token:', tx.token.name, `(${tx.token.symbol})`);
  console.log('  Buyer:', tx.buyer.username, `(${tx.buyerId})`);
  console.log('  Seller:', tx.seller.username, `(${tx.sellerId})`);
  console.log('  Amount:', tx.amount, 'tokens');
  console.log('  Price per Token:', tx.pricePerToken, 'ETH');
  console.log('  Total Price:', tx.totalPrice, 'ETH');
  console.log('  Platform Fee (2.5%):', tx.platformFee, 'ETH');
  console.log('  Currency:', tx.currency);
  console.log('  Blockchain:', tx.blockchain);
  console.log('  Status:', tx.status);
  console.log('  TxHash:', tx.txHash);
  console.log('  Created:', tx.createdAt);
  
  await prisma.$disconnect();
}

const txHash = process.argv[2];
if (!txHash) {
  console.log('Usage: node verify-db-transaction.js <transaction-hash>');
  process.exit(1);
}

verifyDbTransaction(txHash)
  .then(() => process.exit(0))
  .catch(error => {
    console.error('Error:', error.message);
    process.exit(1);
  });
