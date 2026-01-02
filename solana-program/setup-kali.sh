#!/bin/bash

# Collecto Solana Setup Script for Kali Linux (WSL)
# This script installs all prerequisites and sets up the Solana development environment

set -e

echo "🚀 Collecto Solana Setup for Kali Linux"
echo "========================================"
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

print_info() {
    echo -e "${YELLOW}ℹ️  $1${NC}"
}

# Check if running in WSL
if ! grep -q Microsoft /proc/version; then
    print_error "This script is designed for WSL. Please run in Kali WSL."
    exit 1
fi

print_success "Running in WSL environment"
echo ""

# 1. Update system
print_info "Step 1: Updating system packages..."
sudo apt update && sudo apt upgrade -y
print_success "System updated"
echo ""

# 2. Install build essentials
print_info "Step 2: Installing build essentials..."
sudo apt install -y \
    build-essential \
    pkg-config \
    libudev-dev \
    llvm \
    libclang-dev \
    protobuf-compiler \
    libssl-dev \
    curl \
    git \
    wget
print_success "Build essentials installed"
echo ""

# 3. Install Rust
print_info "Step 3: Installing Rust..."
if command -v rustc &> /dev/null; then
    print_info "Rust already installed: $(rustc --version)"
else
    curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y
    source "$HOME/.cargo/env"
    print_success "Rust installed: $(rustc --version)"
fi
echo ""

# 4. Install Solana CLI
print_info "Step 4: Installing Solana CLI..."
if command -v solana &> /dev/null; then
    print_info "Solana already installed: $(solana --version)"
else
    sh -c "$(curl -sSfL https://release.solana.com/v1.17.0/install)"
    export PATH="$HOME/.local/share/solana/install/active_release/bin:$PATH"
    print_success "Solana CLI installed: $(solana --version)"
fi
echo ""

# 5. Install Node.js and Yarn
print_info "Step 5: Installing Node.js and Yarn..."
if command -v node &> /dev/null; then
    print_info "Node.js already installed: $(node --version)"
else
    curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
    sudo apt install -y nodejs
    print_success "Node.js installed: $(node --version)"
fi

if command -v yarn &> /dev/null; then
    print_info "Yarn already installed: $(yarn --version)"
else
    sudo npm install -g yarn
    print_success "Yarn installed: $(yarn --version)"
fi
echo ""

# 6. Install Anchor
print_info "Step 6: Installing Anchor CLI..."
if command -v anchor &> /dev/null; then
    print_info "Anchor already installed: $(anchor --version)"
else
    cargo install --git https://github.com/coral-xyz/anchor avm --locked --force
    avm install latest
    avm use latest
    print_success "Anchor installed: $(anchor --version)"
fi
echo ""

# 7. Configure Solana
print_info "Step 7: Configuring Solana..."
solana config set --url devnet
print_success "Solana configured for devnet"
echo ""

# 8. Create/Check Solana Keypair
print_info "Step 8: Setting up Solana keypair..."
if [ -f "$HOME/.config/solana/id.json" ]; then
    print_info "Keypair already exists"
    PUBKEY=$(solana address)
    print_info "Your address: $PUBKEY"
else
    solana-keygen new --outfile ~/.config/solana/id.json --no-bip39-passphrase
    PUBKEY=$(solana address)
    print_success "Keypair created"
    print_info "Your address: $PUBKEY"
fi
echo ""

# 9. Airdrop SOL
print_info "Step 9: Requesting SOL airdrop..."
BALANCE=$(solana balance | awk '{print $1}')
if (( $(echo "$BALANCE < 1" | bc -l) )); then
    print_info "Current balance: $BALANCE SOL"
    print_info "Requesting 2 SOL airdrop..."
    solana airdrop 2 || print_error "Airdrop failed. You may need to request manually."
    sleep 2
    NEW_BALANCE=$(solana balance)
    print_success "New balance: $NEW_BALANCE"
else
    print_info "Balance sufficient: $BALANCE SOL"
fi
echo ""

# 10. Add to PATH permanently
print_info "Step 10: Adding to PATH..."
if ! grep -q "solana/install/active_release/bin" ~/.bashrc; then
    echo 'export PATH="$HOME/.local/share/solana/install/active_release/bin:$PATH"' >> ~/.bashrc
    print_success "Added Solana to PATH in ~/.bashrc"
fi

if ! grep -q "cargo/env" ~/.bashrc; then
    echo 'source "$HOME/.cargo/env"' >> ~/.bashrc
    print_success "Added Cargo to PATH in ~/.bashrc"
fi
echo ""

# 11. Initialize Anchor project
print_info "Step 11: Initializing Anchor project..."
if [ -d "collecto-solana" ]; then
    print_info "Project already exists"
else
    anchor init collecto-solana
    print_success "Anchor project initialized"
fi
echo ""

# Summary
echo "=========================================="
echo "🎉 Setup Complete!"
echo "=========================================="
echo ""
print_success "All tools installed successfully!"
echo ""
echo "📋 Installed versions:"
echo "  - Rust: $(rustc --version)"
echo "  - Solana: $(solana --version | head -n 1)"
echo "  - Anchor: $(anchor --version)"
echo "  - Node.js: $(node --version)"
echo "  - Yarn: $(yarn --version)"
echo ""
echo "💰 Wallet Info:"
echo "  - Address: $(solana address)"
echo "  - Balance: $(solana balance)"
echo "  - Network: $(solana config get | grep 'RPC URL' | awk '{print $3}')"
echo ""
echo "🚀 Next Steps:"
echo "  1. Reload your shell: source ~/.bashrc"
echo "  2. Navigate to project: cd collecto-solana"
echo "  3. Copy program files from ../programs/"
echo "  4. Build: anchor build"
echo "  5. Deploy: anchor deploy"
echo ""
echo "📚 Documentation:"
echo "  - README: ../README.md"
echo "  - Anchor Docs: https://www.anchor-lang.com/"
echo "  - Solana Docs: https://docs.solana.com/"
echo ""
print_success "Happy coding! 🚀"
