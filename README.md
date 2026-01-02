# NFT Marketplace

A complete NFT marketplace platform with character creation, trading, and marketplace functionality.

## Project Structure

```
├── backend/                 # Express.js API server
├── smart-contract/         # Hardhat smart contracts
├── frontend/               # Vite + React + Tailwind frontend
├── database/               # Database migrations and schema
└── README.md
```

## Getting Started

### Backend Setup
```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

### Smart Contracts Setup
```bash
cd smart-contract
npm install
cp .env.example .env
npm run compile
npm test
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

## Features

- **Character Creation**: Create and customize NFT characters
- **Marketplace**: Buy, sell, and trade NFTs
- **Wallet Integration**: Connect and manage crypto wallets
- **User Profiles**: Manage user accounts and NFT collections
- **Smart Contracts**: Secure blockchain transactions

## Tech Stack

- **Backend**: Express.js, MongoDB, Web3.js
- **Smart Contracts**: Solidity, Hardhat, OpenZeppelin
- **Frontend**: React, Vite, Tailwind CSS
- **Database**: MongoDB with Mongoose

