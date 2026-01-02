const { ethers } = require('ethers');

async function sendEth() {
  try {
    const toAddress = process.argv[2];
    const amount = process.argv[3] || '10';

    if (!toAddress) {
      console.error('Usage: node scripts/send-eth.js <toAddress> <amount>');
      process.exit(1);
    }

    // Connect to Hardhat node
    const provider = new ethers.JsonRpcProvider('http://127.0.0.1:8545');
    
    // Get Hardhat's first account (has 10000 ETH)
    const signer = await provider.getSigner(0);
    const fromAddress = await signer.getAddress();
    
    console.log(`From: ${fromAddress}`);
    console.log(`To: ${toAddress}`);
    console.log(`Amount: ${amount} ETH`);
    
    // Check balances before
    const fromBalanceBefore = await provider.getBalance(fromAddress);
    const toBalanceBefore = await provider.getBalance(toAddress);
    console.log(`\nBefore:`);
    console.log(`  From balance: ${ethers.formatEther(fromBalanceBefore)} ETH`);
    console.log(`  To balance: ${ethers.formatEther(toBalanceBefore)} ETH`);

    // Send transaction
    console.log(`\nSending...`);
    const tx = await signer.sendTransaction({
      to: toAddress,
      value: ethers.parseEther(amount)
    });
    
    console.log(`Transaction hash: ${tx.hash}`);
    console.log(`Waiting for confirmation...`);
    
    const receipt = await tx.wait();
    console.log(`✅ Confirmed in block ${receipt.blockNumber}`);
    
    // Check balances after
    const fromBalanceAfter = await provider.getBalance(fromAddress);
    const toBalanceAfter = await provider.getBalance(toAddress);
    console.log(`\nAfter:`);
    console.log(`  From balance: ${ethers.formatEther(fromBalanceAfter)} ETH`);
    console.log(`  To balance: ${ethers.formatEther(toBalanceAfter)} ETH`);
    
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

sendEth();
