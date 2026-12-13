const request = require('supertest');
const app = require('../src/app');

/**
 * Registers a user and returns a cookie-aware Supertest agent plus the user object.
 */
async function createAuthenticatedAgent(overrides = {}) {
  const agent = request.agent(app);
  const userData = {
    name: overrides.name || 'Test User',
    email: overrides.email || `user_${Date.now()}_${Math.random().toString(36).slice(2)}@example.com`,
    password: overrides.password || 'Password123',
  };

  const res = await agent.post('/api/v1/auth/register').send(userData);
  return {
    agent,
    user: res.body.data.user,
    credentials: userData,
  };
}

module.exports = { createAuthenticatedAgent };
