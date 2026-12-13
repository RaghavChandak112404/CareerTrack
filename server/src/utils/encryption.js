const crypto = require('crypto');
const { env } = require('../config/env');

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 12; // Recommended 96-bit IV for GCM

/**
 * Derives and validates the 32-byte encryption key from environment configuration.
 * @returns {Buffer}
 */
function getEncryptionKey() {
  const rawKey = env.integrationEncryptionKey;
  if (!rawKey) {
    throw new Error('INTEGRATION_ENCRYPTION_KEY is required for token encryption.');
  }

  if (!/^[0-9a-fA-F]{64}$/.test(rawKey)) {
    throw new Error(
      'INTEGRATION_ENCRYPTION_KEY must be a 64-character hexadecimal string (32 bytes).'
    );
  }

  return Buffer.from(rawKey, 'hex');
}

/**
 * Encrypts a plaintext string using AES-256-GCM.
 * Format: ivHex:authTagHex:cipherTextHex
 * @param {string} plaintext
 * @returns {string}
 */
function encrypt(plaintext) {
  if (typeof plaintext !== 'string' || plaintext.length === 0) {
    throw new Error('Plaintext must be a non-empty string.');
  }

  const key = getEncryptionKey();
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

  let encrypted = cipher.update(plaintext, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  const authTag = cipher.getAuthTag().toString('hex');

  return `${iv.toString('hex')}:${authTag}:${encrypted}`;
}

/**
 * Decrypts a string encrypted by encrypt() using AES-256-GCM.
 * @param {string} payload - Format ivHex:authTagHex:cipherTextHex
 * @returns {string}
 */
function decrypt(payload) {
  if (typeof payload !== 'string' || payload.length === 0) {
    throw new Error('Encrypted payload must be a non-empty string.');
  }

  const parts = payload.split(':');
  if (parts.length !== 3) {
    throw new Error('Invalid encrypted payload format.');
  }

  const [ivHex, authTagHex, cipherTextHex] = parts;
  const key = getEncryptionKey();
  const iv = Buffer.from(ivHex, 'hex');
  const authTag = Buffer.from(authTagHex, 'hex');

  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(authTag);

  let decrypted = decipher.update(cipherTextHex, 'hex', 'utf8');
  decrypted += decipher.final('utf8');

  return decrypted;
}

module.exports = { encrypt, decrypt };
