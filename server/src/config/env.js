const path = require('path');
const dotenv = require('dotenv');

// Load .env from server directory or project root
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  isTest: process.env.NODE_ENV === 'test',
  port: parseInt(process.env.PORT, 10) || 5000,
  mongodbUri: process.env.MONGODB_URI || '',
  jwtSecret: process.env.JWT_SECRET || '',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  integrationEncryptionKey: process.env.INTEGRATION_ENCRYPTION_KEY || '',
  oauth: {
    gmail: {
      clientId: process.env.GMAIL_CLIENT_ID || '',
      clientSecret: process.env.GMAIL_CLIENT_SECRET || '',
      redirectUri: process.env.GMAIL_REDIRECT_URI || '',
    },
  },
};

/**
 * Validates that critical environment variables are present when running the server.
 * Skipped in test mode where isolated test configuration is injected.
 */
function validateEnv() {
  if (env.isTest) return;

  const missing = [];
  if (!env.mongodbUri) missing.push('MONGODB_URI');
  if (!env.jwtSecret) missing.push('JWT_SECRET');
  if (!env.integrationEncryptionKey) missing.push('INTEGRATION_ENCRYPTION_KEY');

  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }

  if (!/^[0-9a-fA-F]{64}$/.test(env.integrationEncryptionKey)) {
    throw new Error(
      'INTEGRATION_ENCRYPTION_KEY must be a 64-character hexadecimal string (32 bytes).'
    );
  }
}

module.exports = { env, validateEnv };
