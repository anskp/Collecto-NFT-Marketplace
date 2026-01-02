# Collecto Solana Program

A complete Solana program for NFT collections, NFT minting, and RWA token creation using Anchor framework and Metaplex standards.

## Features

- ✅ **Create NFT Collections** - Deploy verified collections using Metaplex standards
- ✅ **Mint NFTs** - Mint NFTs into collections with automatic verification
- ✅ **Create RWA Tokens** - Deploy SPL tokens for Real World Assets
- ✅ **Metaplex Compatible** - Full integration with Metaplex Token Metadata
- ✅ **Production Ready** - Optimized for devnet and mainnet deployment

## Program Structure

```
programs/collecto-solana/src/
├── lib.rs           # Main program entry point
├── collection.rs    # Collection creation logic
├── nft.rs          # NFT minting logic
├── token.rs        # RWA token creation logic
└── errors.rs       # Custom error definitions
```

## Prerequisites

1. **Solana CLI** (v1.17.0+)
2. **Rust** (latest stable)
3. **Anchor CLI** (v0.29.0+)
4. **Node.js** (v16+)

See [SETUP.md](./SETUP.md) for detailed installation instructions.

## Quick Start

### 1. Install Dependencies

```bash
# Install Solana CLI
sh -c "$(curl -sSfL https://release.solana.com/v1.17.0/install)"

# Install Rust
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh

# Install Anchor
cargo install --git https://github.com/coral-xyz/anchor avm --locked --force
avm install latest
avm use latest
```

### 2. Setup Solana Wallet

```bash
# Configure for devnet
solana config set --url devnet

# Create keypair
solana-keygen new --outfile ~/.config/solana/id.json

# Airdrop SOL
solana airdrop 2
```

### 3. Build and Deploy

```bash
# Build program
anchor build

# Get program ID
solana address -k target/deploy/collecto_solana-keypair.json

# Update program ID in:
# - Anchor.toml: programs.devnet.collecto_solana
# - programs/collecto-solana/src/lib.rs: declare_id!()

# Deploy
anchor deploy

# Test
anchor test
```

## Program Instructions

### 1. Create Collection

Creates a new NFT collection with Metaplex metadata.

**Accounts:**
- `payer` - Signer, pays for transaction
- `metadata_account` - PDA for collection metadata
- `master_edition_account` - PDA for master edition
- `collection_mint` - New mint account for collection
- `token_account` - Associated token account

**Parameters:**
- `name: String` - Collection name
- `symbol: String` - Collection symbol
- `uri: String` - Metadata URI (JSON)

### 2. Mint NFT

Mints a new NFT and verifies it as part of a collection.

**Accounts:**
- `payer` - Signer, pays for transaction
- `nft_metadata_account` - PDA for NFT metadata
- `nft_master_edition_account` - PDA for NFT master edition
- `nft_mint` - New mint account for NFT
- `nft_token_account` - Associated token account
- `collection_metadata_account` - Collection metadata PDA
- `collection_master_edition_account` - Collection master edition PDA
- `collection_mint` - Collection mint account

**Parameters:**
- `name: String` - NFT name
- `symbol: String` - NFT symbol
- `uri: String` - Metadata URI (JSON)

### 3. Create RWA Token

Creates a new SPL token for Real World Assets.

**Accounts:**
- `payer` - Signer, pays for transaction
- `token_mint` - New mint account for token
- `token_account` - Associated token account

**Parameters:**
- `name: String` - Token name (stored off-chain)
- `symbol: String` - Token symbol (stored off-chain)
- `decimals: u8` - Token decimals (0-9)
- `initial_supply: u64` - Initial supply to mint

## Testing

```bash
# Run all tests
anchor test

# Run specific test
anchor test -- --test collection

# Test with logs
anchor test -- --show-logs
```

## Deployment

### Devnet

```bash
solana config set --url devnet
anchor build
anchor deploy
```

### Mainnet

```bash
solana config set --url mainnet-beta
anchor build
anchor deploy --provider.cluster mainnet
```

**⚠️ Important:** Ensure you have enough SOL for deployment:
- Devnet: Free via airdrop
- Mainnet: ~2-5 SOL required

## Integration with Backend

See [../backend/src/services/solana.service.js](../backend/src/services/solana.service.js) for backend integration examples.

### Example: Create Collection

```javascript
const { Connection, PublicKey } = require('@solana/web3.js');
const { Program, AnchorProvider } = require('@project-serum/anchor');

const connection = new Connection('https://api.devnet.solana.com');
const program = new Program(IDL, programId, provider);

await program.methods
  .createCollection('My Collection', 'MYCOL', 'https://metadata.json')
  .accounts({
    payer: wallet.publicKey,
    collectionMint: collectionMint.publicKey,
    // ... other accounts
  })
  .signers([wallet, collectionMint])
  .rpc();
```

## Program Addresses

### Devnet
- Program ID: `CollectoProgram11111111111111111111111111111` (update after deployment)
- Metaplex Token Metadata: `metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s`

### Mainnet
- Program ID: TBD
- Metaplex Token Metadata: `metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s`

## Security

- ✅ All accounts validated with Anchor constraints
- ✅ PDA seeds prevent account spoofing
- ✅ Metaplex CPI calls for standard compliance
- ✅ Proper authority checks on all instructions

## Cost Estimates

### Devnet (Free)
- Create Collection: ~0.01 SOL
- Mint NFT: ~0.01 SOL
- Create Token: ~0.002 SOL

### Mainnet
- Create Collection: ~0.01 SOL (~$0.50)
- Mint NFT: ~0.01 SOL (~$0.50)
- Create Token: ~0.002 SOL (~$0.10)

*Prices vary with SOL price*

## Troubleshooting

### Build Errors

```bash
# Clean and rebuild
anchor clean
rm -rf target
anchor build
```

### Deployment Fails

```bash
# Check balance
solana balance

# Increase compute units
anchor deploy --provider.opts '{"preflightCommitment": "confirmed", "commitment": "confirmed"}'
```

### Program Not Found

```bash
# Verify program is deployed
solana program show <PROGRAM_ID>

# Check cluster
solana config get
```

## Resources

- [Anchor Documentation](https://www.anchor-lang.com/)
- [Solana Documentation](https://docs.solana.com/)
- [Metaplex Documentation](https://docs.metaplex.com/)
- [SPL Token Documentation](https://spl.solana.com/token)

## License

MIT

## Support

For issues and questions:
- GitHub Issues: [Create Issue](https://github.com/your-repo/issues)
- Discord: [Join Server](https://discord.gg/your-server)
