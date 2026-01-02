# NFT Marketplace - Complete Development Workflow

## 🎯 High-Level Roadmap (Phases)

### ✅ Phase 0: Prep & Repo + Dev Infra (DONE)
- Monorepo setup with frontend, backend, contracts
- CI/CD pipeline
- Development environment

### ✅ Phase 1: Auth & Non-Custodial Wallet UX (DONE)
- User registration and authentication
- Client-side wallet generation (Ethereum, Solana)
- Wallet connect (MetaMask, Phantom)
- Non-custodial model (users own their keys)

### ✅ Phase 2: NFT Collection + Minting (DONE)
- CollectionFactory contract (Sepolia/Localhost)
- NFT minting with traits
- SVG generation on-chain
- Collection management

### ✅ Phase 3: Metadata & Media Storage (DONE)
- S3/R2 storage integration
- Metadata JSON generation
- tokenURI implementation
- Base64 SVG embedding

### ✅ Phase 4: RWA Token Creation (DONE)
- TokenFactory contract
- ERC-20 token deployment
- Icon selection (preset + custom SVG)
- Token management

### 🚧 Phase 5: Marketplace - List & Buy (IN PROGRESS)
- Marketplace contract (fixed price)
- List NFTs for sale
- Buy NFTs with ETH
- Platform fee + royalty distribution
- Treasury management

### 📋 Phase 6: Royalties & Offers (UPCOMING)
- EIP-2981 royalty implementation
- Off-chain offers with on-chain settlement
- Offer management

### 📋 Phase 7: Drops / Merkle Allowlist (UPCOMING)
- Drop contract with Merkle proofs
- Allowlist management
- Per-wallet mint caps

### 📋 Phase 8: Indexer + Search + UX Polish (UPCOMING)
- Event indexer (The Graph or custom)
- Search functionality (Algolia/Postgres)
- Analytics dashboard

### 📋 Phase 9: Cross-Chain Native Coin Swap (UPCOMING)
- Wormhole integration (ETH ↔ SOL)
- Jupiter integration (Solana DEX)
- Bridge UI and monitoring

### 📋 Phase 10: Add Solana Support (UPCOMING)
- Solana devnet deployment
- Phantom wallet integration
- Solana program development

### 📋 Phase 11: Add Cardano Support (UPCOMING)
- Cardano testnet deployment
- Nami/Lace wallet integration
- Cardano smart contracts

### 📋 Phase 12: Security Audits & Production Launch (UPCOMING)
- Smart contract audits
- Security monitoring
- Bug bounty program
- Production deployment

---

## 📁 Folder Structure

```
nft-marketplace/
├── frontend/                 # React + Vite
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/           # Page components
│   │   ├── contexts/        # React contexts (Auth, etc.)
│   │   └── utils/           # Helper functions
│   └── package.json
│
├── backend/                  # Express.js + Prisma
│   ├── src/
│   │   ├── controllers/     # Route handlers
│   │   ├── services/        # Business logic
│   │   ├── routes/          # API routes
│   │   ├── middleware/      # Auth, validation, etc.
│   │   └── utils/           # Helper functions
│   ├── prisma/
│   │   └── schema.prisma    # Database schema
│   └── package.json
│
└── contract/                 # Hardhat
    ├── contracts/           # Solidity contracts
    ├── scripts/             # Deployment scripts
    ├── test/                # Contract tests
    └── hardhat.config.js
```

---

## 🔧 Tech Stack

### Frontend
- **Framework**: React + Vite
- **Styling**: Tailwind CSS
- **Wallet**: ethers.js, @solana/wallet-adapter
- **State**: React Context API

### Backend
- **Runtime**: Node.js + Express.js
- **Database**: MySQL + Prisma ORM
- **Auth**: JWT + wallet signatures
- **Storage**: AWS S3 / Cloudflare R2

### Smart Contracts
- **Language**: Solidity ^0.8.19
- **Framework**: Hardhat
- **Libraries**: OpenZeppelin, ERC-721A
- **Networks**: Ethereum (Sepolia), Solana (Devnet), Cardano (Testnet)

---

## 🏗️ Phase 5: Marketplace Implementation

### A. Smart Contract Design

**Marketplace.sol** features:
- `createListing(nftAddress, tokenId, price)` - Seller lists NFT
- `cancelListing(listingId)` - Seller cancels listing
- `buyNFT(listingId)` - Buyer purchases NFT
- Platform fee handling (basis points)
- EIP-2981 royalty payments
- Reentrancy guards

### B. Backend Implementation

**Event Listener**:
- Listen to `ListingCreated`, `ListingCancelled`, `Sale` events
- Update database for UI queries
- Track marketplace statistics

**API Endpoints**:
- `POST /marketplace/list` - Create listing
- `DELETE /marketplace/list/:id` - Cancel listing
- `POST /marketplace/buy/:id` - Buy NFT
- `GET /marketplace/listings` - Get all listings
- `GET /marketplace/listings/:id` - Get listing details

### C. Database Schema

```prisma
model Listing {
  id          String   @id @default(cuid())
  nftId       String
  sellerId    String
  price       Decimal
  currency    String   @default("ETH")
  status      String   @default("active") // active, sold, cancelled
  expiresAt   DateTime?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  
  nft         NFT      @relation(fields: [nftId], references: [id])
  seller      User     @relation(fields: [sellerId], references: [id])
  transactions Transaction[]
}
```

### D. Frontend Implementation

**Listing Flow**:
1. User selects NFT from portfolio
2. Approve marketplace contract (if not approved)
3. Set price and create listing
4. Sign transaction with MetaMask

**Buying Flow**:
1. Browse marketplace listings
2. View NFT details
3. Click "Buy Now"
4. Confirm transaction (price + gas)
5. NFT transferred to buyer

---

## 🔐 Security Considerations

### Smart Contracts
- ✅ Reentrancy guards on all state-changing functions
- ✅ Access control (Ownable, role-based)
- ✅ Input validation
- ✅ Safe math operations
- ✅ Approval checks before transfers

### Backend
- ✅ Never store private keys
- ✅ JWT token expiration
- ✅ Rate limiting
- ✅ Input sanitization
- ✅ CORS configuration

### Frontend
- ✅ Client-side wallet generation
- ✅ Secure mnemonic handling
- ✅ Transaction confirmation prompts
- ✅ Gas estimation display

---

## 🧪 Testing Strategy

### Unit Tests (Hardhat)
```bash
npx hardhat test
```
- Test all contract functions
- Test edge cases (zero values, overflows)
- Test access control
- Test event emissions

### Integration Tests
- End-to-end flows (mint → list → buy)
- Multi-user scenarios
- Fee calculations
- Royalty distributions

### Manual Testing (Sepolia)
- Deploy contracts to testnet
- Test with real wallets
- Verify on Etherscan
- Test marketplace flows

---

## 📊 Database Schema (Complete)

```prisma
model User {
  id           String   @id @default(cuid())
  email        String   @unique
  username     String   @unique
  password     String
  bio          String?
  location     String?
  profileImage String?
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
  
  wallets            Wallet[]
  collections        Collection[]
  rwaTokens          RWAToken[]
  nfts               NFT[]
  buyerTransactions  Transaction[] @relation("BuyerTransactions")
  sellerTransactions Transaction[] @relation("SellerTransactions")
  listings           Listing[]
}

model Wallet {
  id           String   @id @default(cuid())
  userId       String
  address      String   @unique
  blockchain   String   // 'ethereum' or 'solana'
  encryptedKey String
  isActive     Boolean  @default(true)
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
  
  user User @relation(fields: [userId], references: [id])
  nfts NFT[]
}

model Collection {
  id              String   @id @default(cuid())
  name            String
  symbol          String
  description     String?
  image           String?
  contractAddress String   @unique
  blockchain      String
  maxSupply       Int
  mintPrice       String
  creatorId       String
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  
  creator User @relation(fields: [creatorId], references: [id])
  nfts    NFT[]
}

model RWAToken {
  id              String   @id @default(cuid())
  name            String
  symbol          String
  description     String?
  icon            String?
  initialSupply   String
  contractAddress String   @unique
  blockchain      String
  creatorId       String
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  
  creator User @relation(fields: [creatorId], references: [id])
}

model NFT {
  id           String   @id @default(cuid())
  tokenId      String
  collectionId String
  metadata     Json
  ownerId      String
  walletId     String
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
  
  collection   Collection @relation(fields: [collectionId], references: [id])
  owner        User @relation(fields: [ownerId], references: [id])
  wallet       Wallet @relation(fields: [walletId], references: [id])
  listings     Listing[]
  transactions Transaction[]
  
  @@unique([tokenId, collectionId])
}

model Listing {
  id          String    @id @default(cuid())
  nftId       String
  sellerId    String
  price       Decimal
  currency    String    @default("ETH")
  status      String    @default("active")
  expiresAt   DateTime?
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
  
  nft          NFT @relation(fields: [nftId], references: [id])
  seller       User @relation(fields: [sellerId], references: [id])
  transactions Transaction[]
}

model Transaction {
  id             String   @id @default(cuid())
  listingId      String?
  nftId          String
  buyerId        String
  sellerId       String
  amount         Decimal
  currency       String   @default("ETH")
  platformFee    Decimal
  txHash         String   @unique
  blockchain     String
  status         String   @default("pending")
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt
  
  listing Listing? @relation(fields: [listingId], references: [id])
  nft     NFT @relation(fields: [nftId], references: [id])
  buyer   User @relation("BuyerTransactions", fields: [buyerId], references: [id])
  seller  User @relation("SellerTransactions", fields: [sellerId], references: [id])
}
```

---

## 🚀 Deployment Checklist

### Sepolia Testnet
- [ ] Get Sepolia ETH from faucet
- [ ] Deploy CollectionFactory
- [ ] Deploy TokenFactory
- [ ] Deploy Marketplace
- [ ] Verify contracts on Etherscan
- [ ] Update backend with contract addresses
- [ ] Test end-to-end flows

### Production (Mainnet)
- [ ] Complete security audit
- [ ] Set up multisig treasury (Gnosis Safe)
- [ ] Deploy contracts with deterministic addresses
- [ ] Set up monitoring and alerts
- [ ] Configure rate limits
- [ ] Enable bug bounty program
- [ ] Launch!

---

## 📚 Resources & Documentation

### Ethereum
- [OpenZeppelin Contracts](https://docs.openzeppelin.com/contracts/)
- [Hardhat Documentation](https://hardhat.org/docs)
- [ethers.js Documentation](https://docs.ethers.org/)
- [EIP-721 Standard](https://eips.ethereum.org/EIPS/eip-721)
- [EIP-2981 Royalties](https://eips.ethereum.org/EIPS/eip-2981)

### Solana
- [Solana Documentation](https://docs.solana.com/)
- [Phantom Wallet](https://docs.phantom.com/)
- [Anchor Framework](https://www.anchor-lang.com/)

### Cardano
- [Cardano Documentation](https://docs.cardano.org/)
- [Nami Wallet](https://namiwallet.io/)
- [Cardano Serialization Lib](https://github.com/Emurgo/cardano-serialization-lib)

### Bridges
- [Wormhole Documentation](https://docs.wormhole.com/)
- [THORChain Documentation](https://docs.thorchain.org/)
- [Axelar Documentation](https://docs.axelar.dev/)

---

## 🎯 Current Status

### ✅ Completed
- Phase 0: Infrastructure setup
- Phase 1: Auth & wallet management
- Phase 2: NFT collections & minting
- Phase 3: Metadata & storage
- Phase 4: RWA token creation

### 🚧 In Progress
- Phase 5: Marketplace implementation

### 📋 Next Steps
1. Create Marketplace.sol contract
2. Deploy to Hardhat localhost
3. Build marketplace backend API
4. Create marketplace frontend UI
5. Test listing and buying flows
6. Deploy to Sepolia testnet

---

## 💡 Best Practices

### Smart Contracts
- Keep contracts simple and focused
- Use established patterns (factory, proxy)
- Emit events for all state changes
- Write comprehensive tests
- Get audited before mainnet

### Backend
- Never store private keys
- Use environment variables for secrets
- Implement proper error handling
- Log all important actions
- Use database transactions

### Frontend
- Show clear transaction status
- Display gas estimates
- Handle wallet connection errors
- Provide helpful error messages
- Make UX intuitive

---

## 🔄 Development Workflow

1. **Local Development**
   ```bash
   # Terminal 1: Hardhat node
   cd contract && npx hardhat node
   
   # Terminal 2: Backend
   cd backend && npm run dev
   
   # Terminal 3: Frontend
   cd frontend && npm run dev
   ```

2. **Deploy Contracts**
   ```bash
   cd contract
   npx hardhat run scripts/deploy-all.js --network localhost
   ```

3. **Database Migrations**
   ```bash
   cd backend
   npx prisma migrate dev
   npx prisma generate
   ```

4. **Testing**
   ```bash
   # Contract tests
   cd contract && npx hardhat test
   
   # Backend tests
   cd backend && npm test
   
   # Frontend tests
   cd frontend && npm test
   ```

---

## 📞 Support & Community

- GitHub Issues: Report bugs and request features
- Discord: Join the community
- Documentation: Read the full docs
- Twitter: Follow for updates

---

**Last Updated**: November 14, 2025
**Version**: 1.0.0
**Status**: Phase 5 - Marketplace Development
