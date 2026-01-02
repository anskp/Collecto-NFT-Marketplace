# 📚 Collecto Solana Program - Documentation Index

## 🎯 Quick Navigation

### 🚀 **I want to deploy NOW**
→ **[START-HERE.md](./START-HERE.md)** → **[STEP-BY-STEP.md](./STEP-BY-STEP.md)**

### 📖 **I want to understand first**
→ **[README.md](./README.md)**

### 🔧 **I need setup help**
→ **[KALI-QUICKSTART.md](./KALI-QUICKSTART.md)**

---

## 📄 All Documents

| File | Description | Read When |
|------|-------------|-----------|
| **[START-HERE.md](./START-HERE.md)** | Overview & quick start | First time |
| **[STEP-BY-STEP.md](./STEP-BY-STEP.md)** | Complete deployment guide | Deploying |
| **[KALI-QUICKSTART.md](./KALI-QUICKSTART.md)** | Kali WSL specific guide | Using Kali |
| **[README.md](./README.md)** | Program documentation | Understanding |
| **[SETUP.md](./SETUP.md)** | Manual installation | Troubleshooting |
| **[SOLANA_INTEGRATION_COMPLETE.md](../SOLANA_INTEGRATION_COMPLETE.md)** | Integration summary | Overview |

---

## 🛠️ Scripts

| Script | Purpose | Usage |
|--------|---------|-------|
| `setup-kali.sh` | Install all prerequisites | `./setup-kali.sh` |
| `copy-program-files.sh` | Copy program files | `./copy-program-files.sh` |
| `make-executable.sh` | Make scripts executable | `./make-executable.sh` |

---

## 📁 Program Files

| File | Purpose |
|------|---------|
| `programs/collecto-solana/src/lib.rs` | Main program entry |
| `programs/collecto-solana/src/collection.rs` | Collection creation |
| `programs/collecto-solana/src/nft.rs` | NFT minting |
| `programs/collecto-solana/src/token.rs` | Token creation |
| `programs/collecto-solana/src/errors.rs` | Error definitions |

---

## 🎯 Recommended Reading Order

### For Deployment:
1. START-HERE.md
2. STEP-BY-STEP.md
3. (Deploy!)

### For Understanding:
1. README.md
2. KALI-QUICKSTART.md
3. SETUP.md

### For Integration:
1. SOLANA_INTEGRATION_COMPLETE.md
2. README.md (Integration section)

---

## ⚡ Super Quick Start

```bash
# 1. Open Kali
kali

# 2. Navigate
cd /mnt/c/Users/anask/Desktop/nft-marketplace/solana-program

# 3. Setup
chmod +x setup-kali.sh && ./setup-kali.sh

# 4. Deploy
# Follow STEP-BY-STEP.md
```

---

## 🆘 Help

- **Installation issues**: See SETUP.md
- **Kali-specific issues**: See KALI-QUICKSTART.md
- **Deployment issues**: See STEP-BY-STEP.md (Troubleshooting)
- **Program questions**: See README.md

---

**Start here**: [START-HERE.md](./START-HERE.md)
