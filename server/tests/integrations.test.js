const { createAuthenticatedAgent } = require('./helpers');
const { encrypt, decrypt } = require('../src/utils/encryption');

describe('Integrations, Sync & Encryption', () => {
  test('lists all supported and unsupported integration providers honestly', async () => {
    const { agent } = await createAuthenticatedAgent();

    const res = await agent.get('/api/v1/integrations');
    expect(res.status).toBe(200);
    const providers = res.body.data.integrations;
    expect(providers).toHaveLength(6);

    const linkedin = providers.find((p) => p.provider === 'LINKEDIN');
    const gmail = providers.find((p) => p.provider === 'GMAIL');

    expect(linkedin.connectionStatus).toBe('NOT_SUPPORTED');
    expect(gmail.connectionStatus).toBe('NOT_CONFIGURED');
  });

  test('returns 501 for unsupported provider connection attempt', async () => {
    const { agent } = await createAuthenticatedAgent();

    const res = await agent.post('/api/v1/integrations/LINKEDIN/connect');
    expect(res.status).toBe(501);
    expect(res.body.error.code).toBe('PROVIDER_NOT_SUPPORTED');
  });

  test('returns 400 when provider credentials are missing', async () => {
    const { agent } = await createAuthenticatedAgent();

    const res = await agent.post('/api/v1/integrations/GMAIL/connect');
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('PROVIDER_NOT_CONFIGURED');
  });

  test('retrieves sync status and sync logs', async () => {
    const { agent } = await createAuthenticatedAgent();

    const statusRes = await agent.get('/api/v1/sync/status');
    expect(statusRes.status).toBe(200);
    expect(statusRes.body.data.connectedCount).toBe(0);
    expect(statusRes.body.data.providers).toHaveLength(6);

    const logsRes = await agent.get('/api/v1/sync/logs');
    expect(logsRes.status).toBe(200);
    expect(logsRes.body.data.logs).toEqual([]);
  });

  test('encrypts and decrypts integration tokens using AES-256-GCM', () => {
    const secretToken = 'ya29.a0AfH6SMC_sample_oauth_token_12345';
    const encrypted = encrypt(secretToken);

    expect(encrypted).not.toContain(secretToken);
    expect(encrypted.split(':')).toHaveLength(3);

    const decrypted = decrypt(encrypted);
    expect(decrypted).toBe(secretToken);
  });

  test('rejects tampered ciphertext during decryption', () => {
    const encrypted = encrypt('sensitive-token');
    const parts = encrypted.split(':');
    const tampered = `${parts[0]}:${parts[1]}:${'0'.repeat(parts[2].length)}`;

    expect(() => decrypt(tampered)).toThrow();
  });
});
