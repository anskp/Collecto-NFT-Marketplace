#!/bin/bash

# Script to copy program files to Anchor project after initialization

set -e

echo "📦 Copying Collecto Solana Program Files"
echo "========================================"
echo ""

# Check if collecto-solana directory exists
if [ ! -d "collecto-solana" ]; then
    echo "❌ Error: collecto-solana directory not found"
    echo "Please run: anchor init collecto-solana"
    exit 1
fi

# Copy source files
echo "📄 Copying source files..."
cp -v programs/collecto-solana/src/lib.rs collecto-solana/programs/collecto-solana/src/
cp -v programs/collecto-solana/src/collection.rs collecto-solana/programs/collecto-solana/src/
cp -v programs/collecto-solana/src/nft.rs collecto-solana/programs/collecto-solana/src/
cp -v programs/collecto-solana/src/token.rs collecto-solana/programs/collecto-solana/src/
cp -v programs/collecto-solana/src/errors.rs collecto-solana/programs/collecto-solana/src/

# Copy Cargo.toml
echo "📄 Copying Cargo.toml..."
cp -v programs/collecto-solana/Cargo.toml collecto-solana/programs/collecto-solana/

# Copy Xargo.toml
echo "📄 Copying Xargo.toml..."
cp -v programs/collecto-solana/Xargo.toml collecto-solana/programs/collecto-solana/

echo ""
echo "✅ All files copied successfully!"
echo ""
echo "🚀 Next steps:"
echo "  1. cd collecto-solana"
echo "  2. anchor build"
echo "  3. Get program ID: solana address -k target/deploy/collecto_solana-keypair.json"
echo "  4. Update program ID in Anchor.toml and src/lib.rs"
echo "  5. anchor build (rebuild with new ID)"
echo "  6. anchor deploy"
echo ""
