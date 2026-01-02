const { ethers } = require('ethers');

async function verifyTransaction(txHash) {
  const provider = new ethers.JsonRpcProvider('http://127.0.0.1:8545');
  
  console.log('🔍 Verifying Transaction on Blockchain');
  console.log('=====================================\n');
  
  // Get transaction
  const tx = await provider.getTransaction(txHash);
  console.log('📝 Transaction Details:');
  console.log('  Hash:', tx.hash);
  console.log('  From:', tx.from);
  console.log('  To:', tx.to);
  console.log('  Value:', ethers.formatEther(tx.value), 'ETH');
  console.log('  Gas Price:', ethers.formatUnits(tx.gasPrice, 'gwei'), 'gwei');
  console.log('  Block:', tx.blockNumber);
  console.log('  Nonce:', tx.nonce);
  
  // Get receipt
  const receipt = await provider.getTransactionReceipt(txHash);
  console.log('\n📋 Transaction Receipt:');
  console.log('  Status:', receipt.status === 1 ? '✅ SUCCESS' : '❌ FAILED');
  console.log('  Gas Used:', receipt.gasUsed.toString());
  console.log('  Effective Gas Price:', ethers.formatUnits(receipt.gasPrice, 'gwei'), 'gwei');
  console.log('  Block:', receipt.blockNumber);
  console.log('  Events:', receipt.logs.length);
  
  // Calculate total cost
  const totalCost = receipt.gasUsed * receipt.gasPrice;
  console.log('  Total Gas Cost:', ethers.formatEther(totalCost), 'ETH');
  console.log('  Total Paid (Value + Gas):', ethers.formatEther(BigInt(tx.value) + totalCost), 'ETH');
  
  // Get balances
  console.log('\n💰 Current Balances:');
  const fromBalance = await provider.getBalance(tx.from);
  const toBalance = await provider.getBalance(tx.to);
  console.log('  From:', tx.from);
  console.log('    Balance:', ethers.formatEther(fromBalance), 'ETH');
  console.log('  To:', tx.to);
  console.log('    Balance:', ethers.formatEther(toBalance), 'ETH');
  
  // Parse events
  if (receipt.logs.length > 0) {
    console.log('\n📢 Events Emitted:');
    receipt.logs.forEach((log, i) => {
      console.log(`  Event ${i + 1}:`);
      console.log('    Address:', log.address);
      console.log('    Topics:', log.topics.length);
      console.log('    Data:', log.data.slice(0, 66) + '...');
    });
  }
}

const txHash = process.argv[2];
if (!txHash) {
  console.log('Usage: node verify-transaction.js <transaction-hash>');
  process.exit(1);
}

verifyTransaction(txHash)
  .then(() => process.exit(0))
  .catch(error => {
    console.error('Error:', error.message);
    process.exit(1);
  });
