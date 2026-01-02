# 🎨 NFT Marketplace - Complete Navigation Guide

## 📱 Application Flow

```
┌─────────────────────────────────────────────────────────────┐
│                     LANDING / LOGIN                          │
│  ┌──────────────┐              ┌──────────────┐            │
│  │    Login     │              │   Register   │            │
│  │   /login     │              │  /register   │            │
│  └──────────────┘              └──────────────┘            │
│         │                              │                     │
│         │                              ↓                     │
│         │                    ┌──────────────────┐          │
│         │                    │ Auto-Generate:   │          │
│         │                    │ • ETH Wallet     │          │
│         │                    │ • SOL Wallet     │          │
│         │                    │ • 12-word phrase │          │
│         │                    └──────────────────┘          │
│         │                              │                     │
│         └──────────────┬───────────────┘                    │
│                        ↓                                     │
└────────────────────────────────────────────────────────────┘
                         │
                         ↓
┌─────────────────────────────────────────────────────────────┐
│                  DASHBOARD WITH SIDEBAR                      │
│  ┌──────────┐  ┌────────────────────────────────────────┐  │
│  │          │  │                                        │  │
│  │ SIDEBAR  │  │         MAIN CONTENT AREA             │  │
│  │          │  │                                        │  │
│  │ • Home   │  │  ┌──────────────────────────────┐    │  │
│  │ • Feed   │  │  │                              │    │  │
│  │ • Market │  │  │    Current Page Content      │    │  │
│  │ • Port.  │  │  │                              │    │  │
│  │ • Mint   │  │  │                              │    │  │
│  │ • Wallet │  │  └──────────────────────────────┘    │  │
│  │ • Account│  │                                        │  │
│  │          │  │                                        │  │
│  │ [Logout] │  │                                        │  │
│  └──────────┘  └────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

## 🏠 Page Breakdown

### 1. Home Dashboard (`/home`)
```
┌─────────────────────────────────────────────┐
│ Welcome back, username! 👋                  │
├─────────────────────────────────────────────┤
│ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐       │
│ │Total │ │Active│ │Volume│ │Trend │       │
│ │NFTs  │ │Users │ │      │ │      │       │
│ └──────┘ └──────┘ └──────┘ └──────┘       │
├─────────────────────────────────────────────┤
│ Quick Actions:                              │
│ [Create NFT] [Browse] [My Collection]       │
├─────────────────────────────────────────────┤
│ Recent Activity:                            │
│ • NFT Character #1 - Minted 2 hours ago    │
│ • NFT Character #2 - Minted 2 hours ago    │
└─────────────────────────────────────────────┘
```

### 2. Feed (`/feed`)
```
┌─────────────────────────────────────────────┐
│ NFT Feed                                    │
│ Discover the latest NFT creations          │
├─────────────────────────────────────────────┤
│ [All] [Trending] [New] [Following]         │
├─────────────────────────────────────────────┤
│ ┌────────┐ ┌────────┐ ┌────────┐          │
│ │  NFT   │ │  NFT   │ │  NFT   │          │
│ │ Image  │ │ Image  │ │ Image  │          │
│ │        │ │        │ │        │          │
│ │ ❤️ 45  │ │ ❤️ 89  │ │ ❤️ 156 │          │
│ │ 💬 12  │ │ 💬 23  │ │ 💬 45  │          │
│ │0.5 ETH │ │0.8 ETH │ │1.2 ETH │          │
│ └────────┘ └────────┘ └────────┘          │
└─────────────────────────────────────────────┘
```

### 3. Marketplace (`/marketplace`)
```
┌─────────────────────────────────────────────┐
│ NFT Marketplace                             │
│ Browse and purchase unique NFT characters   │
├─────────────────────────────────────────────┤
│ [Search...] [Sort: Recent ▼] [Rarity: All▼]│
├─────────────────────────────────────────────┤
│ Stats: 6 NFTs | 45.2 ETH Volume | 0.3 Floor│
├─────────────────────────────────────────────┤
│ ┌────────┐ ┌────────┐ ┌────────┐          │
│ │  NFT   │ │  NFT   │ │  NFT   │          │
│ │ [Rare] │ │ [Epic] │ │[Legend]│          │
│ │0.5 ETH │ │0.8 ETH │ │1.2 ETH │          │
│ │[Buy Now]│ │[Buy Now]│ │[Buy Now]│         │
│ └────────┘ └────────┘ └────────┘          │
└─────────────────────────────────────────────┘
```

### 4. Portfolio (`/portfolio`)
```
┌─────────────────────────────────────────────┐
│ My Portfolio                                │
│ Manage your NFT collection                  │
├─────────────────────────────────────────────┤
│ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐       │
│ │Total │ │Total │ │Profit│ │Invest│       │
│ │Value │ │NFTs  │ │/Loss │ │ed    │       │
│ └──────┘ └──────┘ └──────┘ └──────┘       │
├─────────────────────────────────────────────┤
│ [Owned (2)] [Listed (1)] [Activity]        │
├─────────────────────────────────────────────┤
│ ┌────────────────┐ ┌────────────────┐     │
│ │ My Character   │ │ My Character   │     │
│ │ Current: 0.5   │ │ Current: 0.8   │     │
│ │ Purchase: 0.3  │ │ Purchase: 0.5  │     │
│ │ [List] [Trans] │ │ [Edit] [Unlist]│     │
│ └────────────────┘ └────────────────┘     │
└─────────────────────────────────────────────┘
```

### 5. Mint NFT (`/mint`)
```
┌─────────────────────────────────────────────┐
│ ✨ Mint Your NFT                            │
│ Create your unique NFT character           │
├─────────────────────────────────────────────┤
│ Progress: ① ━━━ ② ━━━ ③                   │
├─────────────────────────────────────────────┤
│ STEP 1: Design Character                   │
│ ┌──────────┐  ┌──────────────────┐        │
│ │          │  │ Customize Traits: │        │
│ │ Preview  │  │ Background: [...]  │        │
│ │          │  │ Skin: [...]        │        │
│ │          │  │ Hair: [...]        │        │
│ │[Randomize]│  │ Eyes: [...]        │        │
│ └──────────┘  │ Mouth: [...]       │        │
│               │ Accessories: [...] │        │
│               │ [Next: Add Details]│        │
│               └──────────────────┘        │
├─────────────────────────────────────────────┤
│ STEP 2: Add Details                        │
│ Name: [________________]                   │
│ Description: [__________]                  │
│ [Back] [Mint NFT]                          │
├─────────────────────────────────────────────┤
│ STEP 3: Success! 🎉                        │
│ Token ID: #1234                            │
│ Transaction: 0x...                         │
│ [View Portfolio] [Mint Another]            │
└─────────────────────────────────────────────┘
```

### 6. Wallet (`/wallet`)
```
┌─────────────────────────────────────────────┐
│ My Wallets                                  │
│ Manage your cryptocurrency wallets          │
├─────────────────────────────────────────────┤
│ ┌──────────────────┐ ┌──────────────────┐ │
│ │ Ξ Ethereum       │ │ S Solana         │ │
│ │ (Sepolia)        │ │ (Devnet)         │ │
│ │                  │ │                  │ │
│ │ Address:         │ │ Address:         │ │
│ │ 0x0d13d1e...     │ │ 5MR2xdvX...      │ │
│ │                  │ │                  │ │
│ │ Balance: 0.0 ETH │ │ Balance: 0.0 SOL │ │
│ │                  │ │                  │ │
│ │ [Copy] [Explorer]│ │ [Copy] [Explorer]│ │
│ └──────────────────┘ └──────────────────┘ │
├─────────────────────────────────────────────┤
│ 🔒 Security Information                     │
│ • Wallets are auto-generated and secured   │
│ • Keep recovery phrase safe                │
│ • Testnet wallets (free tokens available)  │
└─────────────────────────────────────────────┘
```

### 7. Account (`/account`)
```
┌─────────────────────────────────────────────┐
│ Account Settings                            │
│ Manage your account information             │
├─────────────────────────────────────────────┤
│ [Profile] [Security] [Wallets]             │
├─────────────────────────────────────────────┤
│ PROFILE TAB:                               │
│ ┌─────────────────────────────────────┐   │
│ │ [Avatar] username                   │   │
│ │          email@example.com          │   │
│ │                                     │   │
│ │ Username: [____________]            │   │
│ │ Email: [_______________]            │   │
│ │                                     │   │
│ │ [Edit Profile]                      │   │
│ └─────────────────────────────────────┘   │
├─────────────────────────────────────────────┤
│ SECURITY TAB:                              │
│ Current Password: [________]               │
│ New Password: [________]                   │
│ Confirm Password: [________]               │
│ [Change Password]                          │
├─────────────────────────────────────────────┤
│ WALLETS TAB:                               │
│ • ETH Wallet: 0x0d13d1e...                │
│ • SOL Wallet: 5MR2xdvX...                 │
│ ⚠️ Never share private keys!               │
└─────────────────────────────────────────────┘
```

## 🎯 User Journey

### New User Registration:
1. Visit `/register`
2. Enter username, email, password
3. Click "Register"
4. **IMPORTANT**: Save the 12-word recovery phrase shown!
5. View your auto-generated ETH and SOL wallets
6. Click "Go to Dashboard"
7. Redirected to `/home`

### Existing User Login:
1. Visit `/login`
2. Enter email and password
3. Click "Login"
4. Redirected to `/home`

### Creating an NFT:
1. Click "Mint NFT" in sidebar or quick actions
2. Customize character traits (or randomize)
3. Add NFT name and description
4. Click "Mint NFT"
5. View success confirmation
6. Go to Portfolio to see your NFT

### Browsing Marketplace:
1. Click "Marketplace" in sidebar
2. Use search and filters
3. Click on NFT to view details
4. Click "Buy Now" to purchase

### Managing Portfolio:
1. Click "Portfolio" in sidebar
2. View your owned and listed NFTs
3. List NFTs for sale
4. Transfer or manage NFTs

## 🔐 Security Features

- ✅ JWT token authentication
- ✅ Protected routes (redirect to login if not authenticated)
- ✅ Encrypted wallet private keys in database
- ✅ 12-word recovery phrase shown only once
- ✅ Password hashing with bcrypt
- ✅ Secure session management

## 📱 Responsive Design

- ✅ Desktop: Fixed sidebar on left
- ✅ Tablet: Collapsible sidebar
- ✅ Mobile: Hamburger menu with slide-out sidebar
- ✅ All pages fully responsive

## 🎨 Design Features

- Purple/Pink gradient theme
- Smooth transitions and hover effects
- Card-based layouts
- Icon integration (Lucide React)
- Consistent spacing and typography
- Loading states and error handling

---

**Ready to use!** Just login and explore all the features! 🚀
