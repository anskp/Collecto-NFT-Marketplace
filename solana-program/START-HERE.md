# 🚀 START HERE - Collecto Solana Program

Welcome! This guide will help you deploy the Collecto Solana program in **under 30 minutes**.

---

## 📋 What You'll Deploy

A complete Solana program with:
- ✅ **NFT Collection Creation** (Metaplex standard)
- ✅ **NFT Minting** (with collection verification)
- ✅ **RWA Token Creation** (SPL tokens)

---

## 🎯 Quick Start (3 Commands)

Open Kali WSL and run:

```bash
# 1. Navigate to project
cd /mnt/c/Users/anask/Desktop/nft-marketplace/solana-program

# 2. Run setup (installs everything)
chmod +x setup-kali.sh && ./setup-kali.sh

# 3. Follow the step-by-step guide
cat STEP-BY-STEP.md
```

---

## 📚 Documentation

Choose your path:

### 🏃 **I want to deploy NOW**
→ Read: **[STEP-BY-STEP.md](./STEP-BY-STEP.md)**
   - Complete deployment guide
   - Copy-paste commands
   - 15-20 minutes

### 🔧 **I want to understand the setup**
→ Read: **[KALI-QUICKSTART.md](./KALI-QUICKSTART.md)**
   - Detailed installation guide
   - Troubleshooting tips
   - Command reference

### 📖 **I want to understand the program**
→ Read: **[README.md](./README.md)**
   - Program architecture
   - Instruction details
   - Integration examples

### 🛠️ **I need to install prerequisites**
→ Read: **[SETUP.md](./SETUP.md)**
   - Manual installation steps
   - Windows-specific instructions
   - Alternative methods

---

## ⚡ Super Quick Start

If you just want to get it running:

```bash
# Open Kali
kali

# Go to project
cd /mnt/c/Users/anask/Desktop/nft-marketplace/solana-program

# Run setup
chmod +x setup-kali.sh
./setup-kali.sh

# Reload shell
source ~/.bashrc

# Copy files
chmod +x copy-program-files.sh
./copy-program-files.sh

# Build and deploy
cd collecto-solana
anchor build
PROGRAM_ID=$(solana address -k target/deploy/collecto_solana-keypair.json)
echo "Your Program ID: $PROGRAM_ID"

# Update Anchor.toml and lib.rs with your PROGRAM_ID
# Then:
anchor build
anchor deploy

# Done! 🎉
```

---

## 🎓 What You Need to Know

### Prerequisites
- ✅ You have Kali Linux WSL (type `kali` to open)
- ✅ You have internet connection
- ✅ You have ~30 minutes

### What Gets Installed
- Rust (programming language)
- Solana CLI (blockchain tools)
- Anchor CLI (smart contract framework)
- Node.js & Yarn (JavaScript tools)

### What Gets Created
- Solana wallet (with test SOL)
- Compiled program (`.so` file)
- Program ID (unique address)
- Deployment on devnet (test network)

---

## 🎯 Success Criteria

You'll know it worked when:

1. ✅ `anchor --version` shows version number
2. ✅ `solana balance` shows ~2 SOL
3. ✅ `anchor build` completes without errors
4. ✅ `anchor deploy` shows "Deploy success"
5. ✅ You can see your program on Solana Explorer

---

## 🆘 Need Help?

### Common Issues

**"anchor: command not found"**
```bash
source ~/.bashrc
```

**"Insufficient balance"**
```bash
solana airdrop 2
```

**"Build failed"**
```bash
anchor clean
anchor build
```

### Still Stuck?

1. Check the error message
2. Look in STEP-BY-STEP.md troubleshooting section
3. Verify all prerequisites are installed
4. Try cleaning and rebuilding

---

## 📊 Time Estimates

| Task | Time |
|------|------|
| Setup script | 10-15 min |
| Copy files | 1 min |
| First build | 2-5 min |
| Deploy | 1-2 min |
| **Total** | **15-25 min** |

---

## 🎉 After Deployment

Once deployed, you'll have:

1. **Program ID** - Your program's address on Solana
2. **Live Program** - Running on devnet
3. **3 Instructions** - Ready to call from backend
4. **Explorer Link** - View your program online

Next steps:
- Integrate with backend
- Test the instructions
- Deploy to mainnet (when ready)

---

## 🚀 Ready?

**Choose your path:**

- 🏃 **Fast track**: Open [STEP-BY-STEP.md](./STEP-BY-STEP.md)
- 📖 **Learn first**: Open [README.md](./README.md)
- 🔧 **Setup help**: Open [KALI-QUICKSTART.md](./KALI-QUICKSTART.md)

---

## 📞 Quick Reference

```bash
# Open Kali
kali

# Navigate
cd /mnt/c/Users/anask/Desktop/nft-marketplace/solana-program

# Setup
./setup-kali.sh

# Build
cd collecto-solana
anchor build

# Deploy
anchor deploy

# Check
solana program show YOUR_PROGRAM_ID
```

---

**Let's build! 🚀**

Start with: **[STEP-BY-STEP.md](./STEP-BY-STEP.md)**
