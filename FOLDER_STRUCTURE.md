# Project Folder Structure

This document outlines the directory structure of the NFT Marketplace project.

## Root Directory
The root directory contains project-wide documentation and the main sub-projects.

```text
nft-marketplace/
├── backend/                 # Node.js/Express backend with Prisma
├── contract/                # EVM Smart Contracts (Hardhat)
├── frontend/                # React Frontend (Vite)
├── solana-program/          # Solana Smart Contracts (Anchor)
└── *.md                     # Project documentation and guides
```

## 1. Backend (`/backend`)
Node.js application handling API requests, database interactions, and blockchain event indexing.

```text
backend/
├── prisma/                  # Database schema and migrations
├── scripts/                 # Utility scripts
├── src/
│   ├── abis/               # Contract ABIs
│   ├── config/             # Configuration files (DB, Blockchain)
│   ├── controllers/        # Request handlers
│   ├── middleware/         # Express middleware (Auth, Validation)
│   ├── routes/             # API route definitions
│   ├── services/           # Business logic & External services
│   ├── utils/              # Helper functions
│   └── server.js           # Entry point
├── .env                     # Environment variables
└── package.json
```

## 2. Frontend (`/frontend`)
React application built with Vite and Tailwind CSS.

```text
frontend/
├── src/
│   ├── components/         # Reusable UI components
│   ├── contexts/           # React Contexts (e.g., Web3 state)
│   ├── pages/              # Page components (Routing targets)
│   ├── services/           # API calls and Blockchain interactions
│   ├── utils/              # Helper functions
│   ├── App.jsx             # Main App component
│   └── main.jsx            # Entry point
├── index.html
├── tailwind.config.js
└── vite.config.js
```

## 3. EVM Contracts (`/contract`)
Hardhat project for Ethereum/Polygon smart contracts.

```text
contract/
├── contracts/              # Solidity smart contracts
├── scripts/                # Deployment and interaction scripts
├── test/                   # Contract tests
├── hardhat.config.ts       # Hardhat configuration
└── typechain-types/        # TypeScript bindings for contracts
```

## 4. Solana Programs (`/solana-program`)
Anchor project for Solana smart contracts.

```text
solana-program/
├── programs/               # Rust smart contracts (programs)
├── Anchor.toml             # Anchor configuration
└── *.md                    # Solana-specific guides
```

## Key Documentation Files
- `README.md`: General project overview.
- `QUICK_START.md`: Guide to get the project running quickly.
- `COMPLETE_WORKFLOW.md`: Detailed workflow instructions.
- `NAVIGATION_GUIDE.md`: Guide for navigating the codebase.
