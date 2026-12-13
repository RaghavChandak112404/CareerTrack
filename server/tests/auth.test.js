const request = require('supertest');
const app = require('../src/app');
const User = require('../src/models/User');

describe('Authentication API (/api/v1/auth)', () => {
  const validUser = {
    name: 'Alice Candidate',
    email: 'Alice.Candidate@Example.com',
    password: 'StrongPassword123',
  };

  test('registers a new user, normalizes email, hashes password, and enforces USER role', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ ...validUser, role: 'ADMIN' });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user).toBeDefined();
    expect(res.body.data.user.email).toBe('alice.candidate@example.com');
    expect(res.body.data.user.role).toBe('USER');
    expect(res.body.data.user.password).toBeUndefined();
    expect(res.body.data.token).toBeUndefined();
    expect(res.headers['set-cookie']).toBeDefined();
    expect(res.headers['set-cookie'][0]).toContain('HttpOnly');
  });

  test('rejects duplicate email registration', async () => {
    await request(app).post('/api/v1/auth/register').send(validUser);
    const res = await request(app).post('/api/v1/auth/register').send(validUser);

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('EMAIL_EXISTS');
  });

  test('rejects invalid email format', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ ...validUser, email: 'not-an-email' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  test('rejects weak password', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ ...validUser, password: 'weak' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  test('logs in with valid credentials and sets HTTP-only cookie', async () => {
    await request(app).post('/api/v1/auth/register').send(validUser);

    const agent = request.agent(app);
    const loginRes = await agent
      .post('/api/v1/auth/login')
      .send({ email: validUser.email, password: validUser.password });

    expect(loginRes.status).toBe(200);
    expect(loginRes.body.success).toBe(true);
    expect(loginRes.body.data.user.email).toBe('alice.candidate@example.com');
    expect(loginRes.body.data.user.password).toBeUndefined();
    expect(loginRes.body.data.token).toBeUndefined();

    const meRes = await agent.get('/api/v1/auth/me');
    expect(meRes.status).toBe(200);
    expect(meRes.body.data.user.email).toBe('alice.candidate@example.com');
  });

  test('rejects incorrect password', async () => {
    await request(app).post('/api/v1/auth/register').send(validUser);

    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: validUser.email, password: 'WrongPassword123' });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  test('rejects protected endpoint access without token', async () => {
    const res = await request(app).get('/api/v1/auth/me');

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  test('rejects protected endpoint access with invalid token', async () => {
    const res = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', 'Bearer invalid.jwt.token');

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('INVALID_TOKEN');
  });

  test('rejects disabled user account on protected endpoint', async () => {
    const agent = request.agent(app);
    const regRes = await agent.post('/api/v1/auth/register').send(validUser);
    await User.findByIdAndUpdate(regRes.body.data.user._id, { isActive: false });

    const meRes = await agent.get('/api/v1/auth/me');
    expect(meRes.status).toBe(401);
    expect(meRes.body.success).toBe(false);
  });

  test('logs out and clears cookie', async () => {
    const agent = request.agent(app);
    await agent.post('/api/v1/auth/register').send(validUser);

    const logoutRes = await agent.post('/api/v1/auth/logout');
    expect(logoutRes.status).toBe(200);

    const meRes = await agent.get('/api/v1/auth/me');
    expect(meRes.status).toBe(401);
  });
});
