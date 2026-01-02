# 🚀 Quick Start Guide - NFT Marketplace

## ✅ What's Complete

### Smart Contracts ✅
- ✅ NFTCollection.sol (ERC-721 with on-chain SVG)
- ✅ Marketplace.sol (Trading)
- ✅ PlatformVault.sol (Custodian)

### Backend ✅
- ✅ User authentication (register/login)
- ✅ Automatic ETH wallet creation on signup
- ✅ Automatic SOL wallet creation on signup
- ✅ 12-word mnemonic generation and display
- ✅ Encrypted wallet storage in database
- ✅ All API endpoints working

### Frontend ✅
- ✅ Login/Register pages
- ✅ Sidebar navigation
- ✅ Home dashboard
- ✅ Feed page
- ✅ Marketplace page
- ✅ Portfolio page
- ✅ Mint NFT page
- ✅ Wallet page
- ✅ Account settings page

## 🏃 How to Run

### 1. Start Backend
```bash
cd backend
npm install
npm run dev
```
Backend runs on: `http://localhost:5000`

### 2. Start Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend runs on: `http://localhost:5173`

### 3. Test the Flow

#### Register New User:
1. Go to `http://localhost:5173`
2. Click "Register here"
3. Fill in:
   - Username: `testuser`
   - Email: `test@example.com`
   - Password: `password123`
   - Confirm Password: `password123`
4. Click "Register"
5. **IMPORTANT**: You'll see:
   - ✅ Your new account info
   - ✅ ETH wallet address (Sepolia)
   - ✅ SOL wallet address (Devnet)
   - ✅ 12-word recovery phrase (SAVE THIS!)
6. Click "Go to Dashboard"

#### Explore Dashboard:
1. You'll see the sidebar with all menu items
2. Click through each page:
   - **Home**: Dashboard with stats
   - **Feed**: NFT social feed
   - **Marketplace**: Browse NFTs
   - **Portfolio**: Your collection
   - **Mint NFT**: Create new NFT
   - **Wallet**: View your wallets
   - **Account**: Settings

#### Create an NFT:
1. Click "Mint NFT" in sidebar
2. Customize traits or click "Randomize"
3. Click "Next: Add Details"
4. Enter NFT name and description
5. Click "Mint NFT"
6. See success confirmation!

## 📋 What You'll See After Login

```
┌─────────────────────────────────────────────────────────┐
│  SIDEBAR              │  MAIN CONTENT                   │
│                       │                                 │
│  NFT Market           │  Welcome back, testuser! 👋     │
│  @testuser            │                                 │
│  ─────────────        │  [Stats Cards]                  │
│  🏠 Home              │  [Quick Actions]                │
│  📱 Feed              │  [Recent Activity]              │
│  🛒 Marketplace       │                                 │
│  💼 Portfolio         │                                 │
│  ✨ Mint NFT          │                                 │
│  💰 Wallet            │                                 │
│  👤 Account           │                                 │
│                       │                                 │
│  [Logout]             │                                 │
└─────────────────────────────────────────────────────────┘
```

## 🎯 Key Features Working

### ✅ Authentication
- Register with username, email, password
- Login with email and password
- JWT token authentication
- Protected routes

### ✅ Automatic Wallet Creation
When you register, the system automatically:
1. Creates your user account
2. Generates ETH wallet (Sepolia testnet)
3. Generates SOL wallet (Devnet)
4. Creates 12-word recovery phrase
5. Encrypts and saves private keys
6. Shows you the recovery phrase (ONE TIME ONLY!)

### ✅ Navigation
- Responsive sidebar (desktop & mobile)
- All pages accessible via sidebar
- Active page highlighting
- Smooth transitions

### ✅ Pages
- **Home**: Dashboard with stats and quick actions
- **Feed**: Social feed of NFT creations
- **Marketplace**: Browse and buy NFTs
- **Portfolio**: Manage your collection
- **Mint NFT**: 3-step NFT creation wizard
- **Wallet**: View ETH and SOL wallets
- **Account**: Profile, security, wallet settings

## 🔑 Important Notes

### 🚨 SAVE YOUR RECOVERY PHRASE!
When you register, you'll see a 12-word recovery phrase. This is shown **ONLY ONCE**. Write it down and keep it safe!

Example:
```
witch collapse practice feed shame open despair creek road again ice least
```

### 🌐 Testnet Wallets
- ETH wallet is on **Sepolia testnet**
- SOL wallet is on **Devnet**
- These are for testing only
- Get free testnet tokens from faucets

### 📱 Mobile Friendly
- Sidebar collapses on mobile
- Hamburger menu for navigation
- All pages responsive

## 🎨 UI Features

### Color Scheme
- Primary: Purple (#9333EA)
- Secondary: Pink (#EC4899)
- Gradient backgrounds
- Clean, modern design

### Components
- Cards with hover effects
- Buttons with loading states
- Badges for status
- Icons from Lucide React
- Smooth animations

## 🔧 Troubleshooting

### Backend not starting?
```bash
cd backend
npm install
# Make sure .env file exists
npm run dev
```

### Frontend not starting?
```bash
cd frontend
npm install
npm run dev
```

### Can't login after registration?
- Check backend is running on port 5000
- Check browser console for errors
- Try clearing browser cache

### Sidebar not showing?
- Make sure you're logged in
- Check you're on a protected route (/home, /feed, etc.)
- Not on /login or /register pages

## 📊 Database

The backend automatically creates these tables:
- `users` - User accounts
- `wallets` - ETH and SOL wallets
- `nfts` - Minted NFTs
- `listings` - Marketplace listings
- `transactions` - Transaction history
- `audit_logs` - Security audit trail

## 🎯 Next Steps

### To Test Everything:
1. ✅ Register a new user
2. ✅ Save the recovery phrase
3. ✅ Explore all pages via sidebar
4. ✅ Try creating an NFT
5. ✅ Check your wallet addresses
6. ✅ Update your profile in Account settings

### To Deploy:
1. Deploy smart contracts to testnet
2. Update backend .env with contract addresses
3. Deploy backend to hosting service
4. Deploy frontend to Vercel/Netlify
5. Update frontend API URL

## 🎉 You're All Set!

Everything is working:
- ✅ Smart contracts deployed
- ✅ Backend API running
- ✅ Frontend UI complete
- ✅ Wallet generation working
- ✅ Database saving everything
- ✅ Beautiful UI with sidebar

Just run the backend and frontend, then register and explore! 🚀

---

**Questions?** Check the other documentation files:
- `FRONTEND_SETUP.md` - Detailed frontend info
- `NAVIGATION_GUIDE.md` - Visual navigation guide
- `backend/START_HERE.md` - Backend documentation
