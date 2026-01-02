# Solana Program Setup Guide

## Prerequisites Installation

### 1. Install Solana CLI (Windows)

Download and install from: https://docs.solana.com/cli/install-solana-cli-tools

Or use PowerShell:
```powershell
# Download installer
Invoke-WebRequest -Uri "https://release.solana.com/v1.17.0/solana-install-init-x86_64-pc-windows-msvc.exe" -OutFile "solana-install-init.exe"

# Run installer
.\solana-install-init.exe

# Add to PATH (restart terminal after)
$env:PATH += ";$env:USERPROFILE\.local\share\solana\install\active_release\bin"
```

Verify installation:
```bash
solana --version
```

### 2. Install Rust

Download from: https://rustup.rs/

Or use PowerShell:
```powershell
Invoke-WebRequest -Uri "https://win.rustup.rs/x86_64" -OutFile "rustup-init.exe"
.\rustup-init.exe
```

### 3. Install Anchor CLI

```bash
cargo install --git https://github.com/coral-xyz/anchor avm --locked --force
avm install latest
avm use latest
```

Verify:
```bash
anchor --version
```

## Project Setup

### 1. Initialize Anchor Project

```bash
cd solana-program
anchor init collecto-solana
cd collecto-solana
```

### 2. Configure Solana for Devnet

```bash
# Set to devnet
solana config set --url devnet

# Create a new keypair (if you don't have one)
solana-keygen new --outfile ~/.config/solana/id.json

# Get your address
solana address

# Airdrop SOL for testing
solana airdrop 2
```

### 3. Build and Deploy

```bash
# Build the program
anchor build

# Get program ID
solana address -k target/deploy/collecto_solana-keypair.json

# Update program ID in:
# - Anchor.toml
# - programs/collecto-solana/src/lib.rs (declare_id!)

# Deploy to devnet
anchor deploy

# Run tests
anchor test
```

## Quick Start (After Installation)

```bash
cd solana-program/collecto-solana
anchor build
anchor deploy
anchor test
```

## Troubleshooting

### "anchor: command not found"
- Restart terminal after installation
- Check PATH includes: `~/.cargo/bin`

### "solana: command not found"
- Restart terminal
- Check PATH includes: `~/.local/share/solana/install/active_release/bin`

### Build errors
```bash
# Clean and rebuild
anchor clean
anchor build
```

### Deployment fails
```bash
# Check balance
solana balance

# Airdrop more SOL
solana airdrop 2
```
