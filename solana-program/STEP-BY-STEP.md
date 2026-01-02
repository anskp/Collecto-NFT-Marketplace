# Step-by-Step Deployment Guide

Complete guide to deploy Collecto Solana program from your Kali WSL environment.

## 🎯 Goal

Deploy the Collecto Solana program to Solana devnet and get it ready for backend integration.

---

## Step 1: Open Kali WSL

From Windows PowerShell or Command Prompt:

```powershell
kali
```

You should see your Kali Linux terminal.

---

## Step 2: Navigate to Project

```bash
cd /mnt/c/Users/anask/Desktop/nft-marketplace/solana-program
```

Verify you're in the right place:
```bash
pwd
ls -la
```

You should see:
- `setup-kali.sh`
- `programs/` directory
- `README.md`
- etc.

---

## Step 3: Run Setup Script

Make the script executable and run it:

```bash
chmod +x setup-kali.sh
./setup-kali.sh
```

This will take 10-15 minutes. It installs:
- Rust
- Solana CLI
- Anchor CLI
- Node.js & Yarn
- Creates wallet
- Airdrops test SOL

**⚠️ Important:** If the script fails, note the error and we can fix it.

---

## Step 4: Reload Shell

After installation completes:

```bash
source ~/.bashrc
```

---

## Step 5: Verify Installation

Check everything is installed:

```bash
# Should show version numbers
rustc --version
solana --version
anchor --version
node --version

# Should show your wallet address
solana address

# Should show ~2 SOL
solana balance
```

If any command fails, the tool isn't installed properly.

---

## Step 6: Copy Program Files

The setup script created `collecto-solana/` directory. Now copy our program files:

```bash
chmod +x copy-program-files.sh
./copy-program-files.sh
```

This copies all the Rust source files into the Anchor project.

---

## Step 7: Navigate to Anchor Project

```bash
cd collecto-solana
```

---

## Step 8: Build Program (First Time)

```bash
anchor build
```

This will:
- Compile the Rust program
- Generate IDL
- Create `target/deploy/` directory

**Expected output:**
```
Compiling collecto-solana v0.1.0
Finished release [optimized] target(s) in 2m 30s
```

---

## Step 9: Get Program ID

```bash
solana address -k target/deploy/collecto_solana-keypair.json
```

**Copy this address!** It will look like:
```
8Z4T6i6jQy3kG1R9hN2vL7oXp5sWqEabcdefghijk
```

---

## Step 10: Update Program ID

You need to update the program ID in 2 files.

### File 1: Anchor.toml

Open in editor:
```bash
nano Anchor.toml
```

Find this line:
```toml
collecto_solana = "CollectoProgram11111111111111111111111111111"
```

Replace with your program ID:
```toml
collecto_solana = "YOUR_PROGRAM_ID_FROM_STEP_9"
```

Save: `Ctrl+O`, `Enter`, `Ctrl+X`

### File 2: programs/collecto-solana/src/lib.rs

Open in editor:
```bash
nano programs/collecto-solana/src/lib.rs
```

Find this line:
```rust
declare_id!("CollectoProgram11111111111111111111111111111");
```

Replace with your program ID:
```rust
declare_id!("YOUR_PROGRAM_ID_FROM_STEP_9");
```

Save: `Ctrl+O`, `Enter`, `Ctrl+X`

---

## Step 11: Rebuild with New ID

```bash
anchor build
```

This rebuilds the program with the correct ID embedded.

---

## Step 12: Deploy to Devnet

```bash
anchor deploy
```

**Expected output:**
```
Deploying workspace: https://api.devnet.solana.com
Upgrade authority: YOUR_WALLET_ADDRESS
Deploying program "collecto_solana"...
Program path: target/deploy/collecto_solana.so...
Program Id: YOUR_PROGRAM_ID

Deploy success
```

**🎉 Congratulations!** Your program is now live on Solana devnet!

---

## Step 13: Verify Deployment

Check your program is deployed:

```bash
solana program show YOUR_PROGRAM_ID
```

**Expected output:**
```
Program Id: YOUR_PROGRAM_ID
Owner: BPFLoaderUpgradeab1e11111111111111111111111
ProgramData Address: ...
Authority: YOUR_WALLET_ADDRESS
Last Deployed In Slot: ...
Data Length: ... bytes
Balance: ... SOL
```

---

## Step 14: Test Program (Optional)

Run the test suite:

```bash
anchor test
```

This will run any tests defined in `tests/` directory.

---

## Step 15: Save Program Information

Create a file with your deployment info:

```bash
cat > deployment-info.txt << EOF
Collecto Solana Program Deployment
===================================

Network: Devnet
Program ID: $(solana address -k target/deploy/collecto_solana-keypair.json)
Wallet: $(solana address)
Deployed: $(date)

RPC URL: https://api.devnet.solana.com
Explorer: https://explorer.solana.com/address/$(solana address -k target/deploy/collecto_solana-keypair.json)?cluster=devnet

Instructions:
1. create_collection - Create NFT collection
2. mint_nft - Mint NFT into collection
3. create_rwa_token - Create RWA token
EOF

cat deployment-info.txt
```

---

## 🎊 Success!

Your Solana program is now deployed! Here's what you have:

✅ **Program ID** - Unique address of your program
✅ **Deployed on Devnet** - Live and ready to use
✅ **3 Instructions** - Collection, NFT, Token creation
✅ **Metaplex Compatible** - Standard NFT format

---

## Next Steps

### 1. View on Explorer

Visit: `https://explorer.solana.com/address/YOUR_PROGRAM_ID?cluster=devnet`

### 2. Integrate with Backend

Update your backend to call this program (we'll create this next).

### 3. Test Instructions

Try calling the program instructions from your backend.

### 4. Deploy to Mainnet (Later)

When ready for production:
```bash
solana config set --url mainnet-beta
anchor deploy --provider.cluster mainnet
```

---

## Troubleshooting

### Build Fails

```bash
# Clean and retry
anchor clean
anchor build
```

### Deployment Fails - Insufficient Balance

```bash
# Check balance
solana balance

# Request more SOL
solana airdrop 2
```

### Deployment Fails - Network Error

```bash
# Check network
solana config get

# Should show devnet
# If not:
solana config set --url devnet
```

### Program Not Found After Deploy

```bash
# Wait a few seconds for network propagation
sleep 10

# Check again
solana program show YOUR_PROGRAM_ID
```

---

## Quick Commands Reference

```bash
# Build
anchor build

# Deploy
anchor deploy

# Test
anchor test

# Clean
anchor clean

# Check balance
solana balance

# Airdrop SOL
solana airdrop 2

# View program
solana program show YOUR_PROGRAM_ID

# View logs (in another terminal)
solana logs YOUR_PROGRAM_ID

# Change network
solana config set --url devnet
solana config set --url mainnet-beta
```

---

## Need Help?

If you encounter any issues:

1. **Check the error message** - It usually tells you what's wrong
2. **Verify balance** - Need ~2 SOL for deployment
3. **Check network** - Should be on devnet
4. **Clean and rebuild** - `anchor clean && anchor build`
5. **Check versions** - Run verification commands from Step 5

---

## Resources

- **Anchor Docs**: https://www.anchor-lang.com/
- **Solana Docs**: https://docs.solana.com/
- **Metaplex**: https://docs.metaplex.com/
- **Explorer**: https://explorer.solana.com/?cluster=devnet

---

**You're all set! 🚀**
