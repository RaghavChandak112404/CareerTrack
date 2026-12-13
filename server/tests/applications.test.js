const { createAuthenticatedAgent } = require('./helpers');

describe('Applications & Imports API', () => {
  test('creates, retrieves, updates, and deletes an application', async () => {
    const { agent } = await createAuthenticatedAgent();

    const createRes = await agent.post('/api/v1/applications').send({
      company: 'Acme Corp',
      jobTitle: 'Backend Engineer',
      jobUrl: 'https://acme.example.com/jobs/123',
      platform: 'LINKEDIN',
      location: 'Remote',
      jobType: 'FULL_TIME',
      status: 'APPLIED',
      priority: 'HIGH',
    });

    expect(createRes.status).toBe(201);
    const appId = createRes.body.data.application._id;
    expect(createRes.body.data.application.company).toBe('Acme Corp');

    const getRes = await agent.get(`/api/v1/applications/${appId}`);
    expect(getRes.status).toBe(200);
    expect(getRes.body.data.application.jobTitle).toBe('Backend Engineer');

    const patchRes = await agent.patch(`/api/v1/applications/${appId}`).send({
      status: 'INTERVIEW',
      notes: 'Phone screen scheduled',
    });
    expect(patchRes.status).toBe(200);
    expect(patchRes.body.data.application.status).toBe('INTERVIEW');

    const deleteRes = await agent.delete(`/api/v1/applications/${appId}`);
    expect(deleteRes.status).toBe(200);

    const afterDeleteRes = await agent.get(`/api/v1/applications/${appId}`);
    expect(afterDeleteRes.status).toBe(404);
  });

  test('supports filtering, search, pagination, and stats', async () => {
    const { agent } = await createAuthenticatedAgent();

    const seed = [
      { company: 'Google', jobTitle: 'SWE Intern', platform: 'LINKEDIN', status: 'APPLIED', priority: 'HIGH', jobType: 'INTERNSHIP' },
      { company: 'Stripe', jobTitle: 'Backend Developer', platform: 'WELLFOUND', status: 'INTERVIEW', priority: 'HIGH', jobType: 'FULL_TIME' },
      { company: 'Razorpay', jobTitle: 'Node.js Engineer', platform: 'NAUKRI', status: 'BOOKMARKED', priority: 'MEDIUM', jobType: 'FULL_TIME' },
    ];

    for (const item of seed) {
      await agent.post('/api/v1/applications').send(item);
    }

    const searchRes = await agent.get('/api/v1/applications?search=Stripe');
    expect(searchRes.status).toBe(200);
    expect(searchRes.body.data.applications).toHaveLength(1);
    expect(searchRes.body.data.applications[0].company).toBe('Stripe');

    const filterRes = await agent.get('/api/v1/applications?platform=NAUKRI&status=BOOKMARKED');
    expect(filterRes.status).toBe(200);
    expect(filterRes.body.data.applications).toHaveLength(1);

    const pageRes = await agent.get('/api/v1/applications?page=1&limit=2');
    expect(pageRes.status).toBe(200);
    expect(pageRes.body.data.applications).toHaveLength(2);
    expect(pageRes.body.data.pagination.total).toBe(3);
    expect(pageRes.body.data.pagination.totalPages).toBe(2);

    const statsRes = await agent.get('/api/v1/applications/stats');
    expect(statsRes.status).toBe(200);
    expect(statsRes.body.data.stats.total).toBe(3);
    expect(statsRes.body.data.stats.byStatus.INTERVIEW).toBe(1);
  });

  test('prevents cross-user access to applications', async () => {
    const { agent: agentA } = await createAuthenticatedAgent({ email: 'usera@example.com' });
    const { agent: agentB } = await createAuthenticatedAgent({ email: 'userb@example.com' });

    const createRes = await agentA.post('/api/v1/applications').send({
      company: 'Private Co',
      jobTitle: 'Security Engineer',
    });
    const appId = createRes.body.data.application._id;

    const getRes = await agentB.get(`/api/v1/applications/${appId}`);
    expect(getRes.status).toBe(404);

    const patchRes = await agentB.patch(`/api/v1/applications/${appId}`).send({ status: 'OFFER' });
    expect(patchRes.status).toBe(404);

    const deleteRes = await agentB.delete(`/api/v1/applications/${appId}`);
    expect(deleteRes.status).toBe(404);
  });

  test('rejects invalid application data', async () => {
    const { agent } = await createAuthenticatedAgent();

    const res = await agent.post('/api/v1/applications').send({
      company: '',
      jobUrl: 'not-a-valid-url',
      platform: 'UNKNOWN_PLATFORM',
    });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  test('allows multiple applications without externalApplicationId and rejects duplicate externalApplicationId', async () => {
    const { agent } = await createAuthenticatedAgent();

    const first = await agent.post('/api/v1/applications').send({
      company: 'Alpha',
      jobTitle: 'Role 1',
      platform: 'INDEED',
    });
    const second = await agent.post('/api/v1/applications').send({
      company: 'Beta',
      jobTitle: 'Role 2',
      platform: 'INDEED',
    });

    expect(first.status).toBe(201);
    expect(second.status).toBe(201);

    const extFirst = await agent.post('/api/v1/applications').send({
      company: 'Gamma',
      jobTitle: 'Role 3',
      platform: 'LINKEDIN',
      externalApplicationId: 'LI-999',
    });
    const extDup = await agent.post('/api/v1/applications').send({
      company: 'Gamma',
      jobTitle: 'Role 3',
      platform: 'LINKEDIN',
      externalApplicationId: 'LI-999',
    });

    expect(extFirst.status).toBe(201);
    expect(extDup.status).toBe(409);
    expect(extDup.body.error.code).toBe('DUPLICATE_APPLICATION');
  });

  test('detects duplicates during import preview and confirm', async () => {
    const { agent } = await createAuthenticatedAgent();

    await agent.post('/api/v1/applications').send({
      company: 'CloudScale',
      jobTitle: 'Platform Engineer',
      platform: 'COMPANY_WEBSITE',
      jobUrl: 'https://cloudscale.dev/jobs/1',
    });

    const records = [
      { company: '  cloudscale ', jobTitle: 'PLATFORM   ENGINEER', platform: 'COMPANY_WEBSITE' },
      { company: 'NewStartup', jobTitle: 'Full Stack Dev', platform: 'WELLFOUND' },
      { company: '', jobTitle: 'Missing Company' },
    ];

    const previewRes = await agent.post('/api/v1/imports/preview').send({ records });
    expect(previewRes.status).toBe(200);
    expect(previewRes.body.data.duplicateCount).toBe(1);
    expect(previewRes.body.data.validCount).toBe(1);
    expect(previewRes.body.data.invalidCount).toBe(1);

    const confirmRes = await agent.post('/api/v1/imports/confirm').send({ records });
    expect(confirmRes.status).toBe(201);
    expect(confirmRes.body.data.createdCount).toBe(1);
    expect(confirmRes.body.data.skippedCount).toBe(2);
  });
});
