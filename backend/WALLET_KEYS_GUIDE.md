# Wallet Keys & Mnemonic Guide

## 🔐 Encryption Details

### Encryption Method
- **Algorithm**: AES (Advanced Encryption Standard)
- **Library**: CryptoJS
- **Key Source**: `ENCRYPTION_KEY` from `.env` file
- **Location**: `backend/src/utils/encryption.util.js`

### How It Works
1. Private keys are encrypted using AES encryption
2. Encryption key is stored in `.env` file (32+ character string)
3. Encrypted data is stored in database `wallets.encryptedKey` column
4. Mnemonics are **NOT stored** in database (only shown once during creation)

---

## 📍 Where Private Keys Are Stored

### Database
- **Table**: `wallets`
- **Column**: `encryptedKey` (encrypted private key)
- **Never stored**: Plaintext private keys or mnemonics

### Example Database Query
```sql
SELECT id, address, blockchain, encryptedKey 
FROM wallets 
WHERE userId = 'user-123';
```

---

## 🔑 How to Retrieve Private Keys

### Method 1: API Endpoint (Recommended)
```bash
POST /api/v1/wallets/:walletId/private-key
Headers: Authorization: Bearer <token>
Body: { "confirmPassword": "user_password" }
```

**Response:**
```json
{
  "success": true,
  "data": {
    "privateKey": "0x..."
  }
}
```

### Method 2: Using Helper Script
```bash
cd backend
node scripts/get-wallet-keys.js <userId> [walletId]
```

**Example:**
```bash
# Get all wallets for a user
node scripts/get-wallet-keys.js user-123

# Get specific wallet
node scripts/get-wallet-keys.js user-123 wallet-456
```

### Method 3: Direct Database Access
```javascript
const { prisma } = require('./src/config/database');
const { decrypt } = require('./src/utils/encryption.util');

const wallet = await prisma.wallet.findUnique({
  where: { id: 'wallet-id' }
});

const privateKey = decrypt(wallet.encryptedKey);
console.log('Private Key:', privateKey);
```

---

## 🌱 Mnemonic Recovery

### When Mnemonic is Returned

1. **During User Registration** (Automatic)
   - Endpoint: `POST /api/v1/auth/register`
   - Response includes `mnemonic` field
   - **This is the ONLY time mnemonic is shown!**

2. **Manual Wallet Creation** (If user doesn't have wallets)
   - Endpoint: `POST /api/v1/wallets/create`
   - Returns mnemonic for both ETH and Solana wallets

### API Response Structure
```json
{
  "success": true,
  "data": {
    "wallets": {
      "eth": { "id": "...", "address": "0x..." },
      "solana": { "id": "...", "address": "..." }
    },
    "mnemonic": "word1 word2 word3 ... word12",
    "warning": "SAVE YOUR MNEMONIC SECURELY. THIS IS THE ONLY TIME IT WILL BE SHOWN!"
  }
}
```

### ⚠️ Important Notes
- **Mnemonic is NOT stored in database**
- **Mnemonic is only returned ONCE** during wallet creation
- **Frontend MUST display and save the mnemonic** when received
- If mnemonic is lost, wallets cannot be recovered (unless private keys are exported)

---

## 🖥️ Frontend Implementation

### Display Mnemonic on Registration

```javascript
// Example: React component
const handleRegister = async (userData) => {
  const response = await fetch('/api/v1/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData)
  });

  const data = await response.json();
  
  if (data.success && data.data.mnemonic) {
    // Show mnemonic modal/dialog
    setMnemonic(data.data.mnemonic);
    setShowMnemonicModal(true);
  }
};

// Mnemonic Modal Component
const MnemonicModal = ({ mnemonic, onClose }) => {
  return (
    <div className="modal">
      <h2>⚠️ Save Your Recovery Phrase</h2>
      <p>This is the ONLY time you'll see this!</p>
      <div className="mnemonic-display">
        {mnemonic.split(' ').map((word, i) => (
          <span key={i} className="word">{i + 1}. {word}</span>
        ))}
      </div>
      <button onClick={onClose}>I've Saved It</button>
    </div>
  );
};
```

---

## 🔒 Security Best Practices

1. **Never log private keys or mnemonics**
2. **Never commit `.env` file** (contains encryption key)
3. **Use HTTPS** for all API calls
4. **Require password confirmation** before showing private keys
5. **Audit log** all private key access
6. **Encrypt at rest** (database encryption)
7. **Use environment variables** for sensitive keys

---

## 🛠️ Troubleshooting

### "Failed to decrypt" Error
- Check `ENCRYPTION_KEY` in `.env` matches the one used during encryption
- Ensure encryption key is at least 32 characters

### "Mnemonic not shown in frontend"
- Check registration response includes `data.mnemonic`
- Verify frontend displays the mnemonic from response
- Check browser console for errors

### "Private key retrieval fails"
- Verify user owns the wallet (`userId` matches)
- Check password confirmation is correct
- Ensure wallet has `encryptedKey` stored

---

## 📝 API Endpoints Summary

| Endpoint | Method | Returns Mnemonic? | Returns Private Key? |
|----------|--------|-------------------|---------------------|
| `/auth/register` | POST | ✅ Yes (once) | ❌ No |
| `/wallets/create` | POST | ✅ Yes (once) | ❌ No |
| `/wallets/:id/private-key` | POST | ❌ No | ✅ Yes (with password) |
| `/wallets` | GET | ❌ No | ❌ No |

---

## 🔍 Database Schema

```prisma
model Wallet {
  id            String   @id @default(uuid())
  userId        String
  address       String
  blockchain    String   // "ethereum" or "solana"
  encryptedKey  String?  // Encrypted private key
  isActive      Boolean  @default(true)
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
}
```

**Note**: No `mnemonic` column exists - it's never stored!

---

## ⚡ Quick Reference

```bash
# Get wallet private key via API
curl -X POST http://localhost:5001/api/v1/wallets/WALLET_ID/private-key \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"confirmPassword": "user_password"}'

# Get wallet keys via script
node backend/scripts/get-wallet-keys.js USER_ID

# Check encryption key
echo $ENCRYPTION_KEY  # Should be 32+ characters
```

