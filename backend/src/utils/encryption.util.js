const CryptoJS = require('crypto-js');
require('dotenv').config();

const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY;

if (!ENCRYPTION_KEY || ENCRYPTION_KEY.length < 32) {
  console.warn('⚠️  WARNING: ENCRYPTION_KEY is not set or too short. Wallet encryption may be insecure!');
}

/**
 * Encrypt sensitive data (like private keys)
 * @param {string} data - Data to encrypt
 * @returns {string} - Encrypted data
 */
const encrypt = (data) => {
  try {
    if (!data) {
      throw new Error('No data provided for encryption');
    }
    
    const encrypted = CryptoJS.AES.encrypt(data, ENCRYPTION_KEY).toString();
    return encrypted;
  } catch (error) {
    console.error('Encryption error:', error.message);
    throw new Error('Failed to encrypt data');
  }
};

/**
 * Decrypt sensitive data
 * @param {string} encryptedData - Encrypted data
 * @returns {string} - Decrypted data
 */
const decrypt = (encryptedData) => {
  try {
    if (!encryptedData) {
      throw new Error('No encrypted data provided for decryption');
    }
    
    const bytes = CryptoJS.AES.decrypt(encryptedData, ENCRYPTION_KEY);
    const decrypted = bytes.toString(CryptoJS.enc.Utf8);
    
    if (!decrypted) {
      throw new Error('Decryption resulted in empty string');
    }
    
    return decrypted;
  } catch (error) {
    console.error('Decryption error:', error.message);
    throw new Error('Failed to decrypt data');
  }
};

/**
 * Hash data using SHA256
 * @param {string} data - Data to hash
 * @returns {string} - Hashed data
 */
const hash = (data) => {
  return CryptoJS.SHA256(data).toString();
};

/**
 * Generate a random encryption key
 * @returns {string} - Random key
 */
const generateRandomKey = () => {
  return CryptoJS.lib.WordArray.random(32).toString();
};

module.exports = {
  encrypt,
  decrypt,
  hash,
  generateRandomKey,
};