# Kali Linux (WSL) Quick Start Guide

## Prerequisites

You have Kali Linux installed via WSL on Windows. You can access it by typing `kali` in PowerShell or Command Prompt.

## Installation Steps

### 1. Open Kali WSL

From Windows PowerShell or Command Prompt:
```bash
kali
```

### 2. Navigate to Project

```bash
cd /mnt/c/Users/anask/Desktop/nft-marketplace/solana-program
```

### 3. Run Setup Script

```bash
# Make script executable
chmod +x setup-kali.sh

# Run setup
./setup-kali.sh
```

This script will:
- ✅ Update system packages
- ✅ Install build essentials
- ✅ Install Rust
- ✅ Install Solana CLI
- ✅ Install Node.js and Yarn
- ✅ Install Anchor CLI
- ✅ Configure Solana for devnet
- ✅ Create wallet keypair
- ✅ Airdrop test SOL
- ✅ Initialize Anchor project

### 4. Reload Shell

After installation:
```bash
source ~/.bashrc
```

### 5. Verify Installation

```bash
# Check versions
rustc --version
solana --version
anchor --version
node --version

# Check wallet
solana address
solana balance
```

## Build and Deploy

### 1. Navigate to Anchor Project

```bash
cd collecto-solana
```

### 2. Copy Program Files

The program files are already created in `programs/collecto-solana/src/`. You need to:

```bash
# Copy the source files
cp -r ../programs/collecto-solana/src/* programs/collecto-solana/src/
cp ../programs/collecto-solana/Cargo.toml programs/collecto-solana/
cp ../programs/collecto-solana/Xargo.toml programs/collecto-solana/
```

### 3. Build Program

```bash
anchor build
```

This will:
- Compile the Rust program
- Generate IDL (Interface Definition Language)
- Create deployable artifacts in `target/deploy/`

### 4. Get Program ID

```bash
solana address -k target/deploy/collecto_solana-keypair.json
```

Copy this address (it will look like: `8Z4T6i6jQy3kG1R9hN2vL7oXp5sWqE...`)

### 5. Update Program ID

Update the program ID in two places:

**File 1: `Anchor.toml`**
```toml
[programs.devnet]
collecto_solana = "YOUR_PROGRAM_ID_HERE"
```

**File 2: `programs/collecto-solana/src/lib.rs`**
```rust
declare_id!("YOUR_PROGRAM_ID_HERE");
```

### 6. Rebuild with New ID

```bash
anchor build
```

### 7. Deploy to Devnet

```bash
anchor deploy
```

### 8. Test (Optional)

```bash
anchor test
```

## Common Commands

### Check Balance
```bash
solana balance
```

### Request Airdrop
```bash
solana airdrop 2
```

### Check Program
```bash
solana program show YOUR_PROGRAM_ID
```

### View Logs
```bash
solana logs YOUR_PROGRAM_ID
```

### Change Network
```bash
# Devnet (default)
solana config set --url devnet

# Mainnet (production)
solana config set --url mainnet-beta

# Localhost (for local testing)
solana config set --url localhost
```

## Troubleshooting

### "anchor: command not found"

```bash
# Reload shell
source ~/.bashrc

# Or manually add to PATH
export PATH="$HOME/.cargo/bin:$PATH"
```

### "solana: command not found"

```bash
# Reload shell
source ~/.bashrc

# Or manually add to PATH
export PATH="$HOME/.local/share/solana/install/active_release/bin:$PATH"
```

### Build Errors

```bash
# Clean and rebuild
anchor clean
rm -rf target
anchor build
```

### Insufficient Balance

```bash
# Check balance
solana balance

# Request airdrop (devnet only)
solana airdrop 2

# Wait a few seconds and check again
sleep 5
solana balance
```

### Deployment Fails

```bash
# Check you're on devnet
solana config get

# Ensure sufficient balance (need ~2 SOL)
solana balance

# Try deploying with more compute
anchor deploy --provider.opts '{"preflightCommitment": "confirmed"}'
```

## File Structure

```
collecto-solana/
├── Anchor.toml              # Anchor configuration
├── Cargo.toml               # Workspace configuration
├── programs/
│   └── collecto-solana/
│       ├── Cargo.toml       # Program dependencies
│       ├── Xargo.toml       # Build configuration
│       └── src/
│           ├── lib.rs       # Main program
│           ├── collection.rs # Collection logic
│           ├── nft.rs       # NFT minting logic
│           ├── token.rs     # Token creation logic
│           └── errors.rs    # Error definitions
├── tests/                   # Test files
└── target/                  # Build artifacts
    └── deploy/
        ├── collecto_solana.so          # Compiled program
        └── collecto_solana-keypair.json # Program keypair
```

## Next Steps

After successful deployment:

1. **Note your Program ID** - You'll need this for backend integration
2. **Test the program** - Use `anchor test` or write custom tests
3. **Integrate with backend** - Update backend services to use Solana
4. **Update frontend** - Add Solana wallet connection (Phantom, Solflare)

## Resources

- [Anchor Documentation](https://www.anchor-lang.com/)
- [Solana Cookbook](https://solanacookbook.com/)
- [Metaplex Docs](https://docs.metaplex.com/)
- [SPL Token](https://spl.solana.com/token)

## Support

If you encounter issues:
1. Check the error message carefully
2. Ensure all prerequisites are installed
3. Verify you're on the correct network (devnet)
4. Check your SOL balance
5. Try cleaning and rebuilding

## Quick Reference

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

# Airdrop
solana airdrop 2

# View program
solana program show <PROGRAM_ID>

# View logs
solana logs <PROGRAM_ID>
```

Happy building! 🚀
