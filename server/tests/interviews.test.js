const { createAuthenticatedAgent } = require('./helpers');

describe('Interviews API (/api/v1/interviews)', () => {
  test('creates, lists, updates, and deletes an interview', async () => {
    const { agent } = await createAuthenticatedAgent();

    const appRes = await agent.post('/api/v1/applications').send({
      company: 'Frigga Cloud',
      jobTitle: 'MERN Engineer',
    });
    const applicationId = appRes.body.data.application._id;

    const createRes = await agent.post('/api/v1/interviews').send({
      applicationId,
      round: 'Technical Round 1',
      scheduledAt: '2026-12-20T10:00:00.000Z',
      meetingLink: 'https://meet.example.com/room-1',
      interviewer: 'Senior Engineer',
    });

    expect(createRes.status).toBe(201);
    const interviewId = createRes.body.data.interview._id;
    expect(createRes.body.data.interview.outcome).toBe('PENDING');

    const listRes = await agent.get(`/api/v1/interviews?applicationId=${applicationId}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.data.interviews).toHaveLength(1);

    const updateRes = await agent.patch(`/api/v1/interviews/${interviewId}`).send({
      outcome: 'PASSED',
      notes: 'Strong system design discussion',
    });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.interview.outcome).toBe('PASSED');

    const deleteRes = await agent.delete(`/api/v1/interviews/${interviewId}`);
    expect(deleteRes.status).toBe(200);
  });

  test('validates application ownership and prevents cross-user interview access', async () => {
    const { agent: agentA } = await createAuthenticatedAgent({ email: 'owner@example.com' });
    const { agent: agentB } = await createAuthenticatedAgent({ email: 'other@example.com' });

    const appRes = await agentA.post('/api/v1/applications').send({
      company: 'Owner Co',
      jobTitle: 'Developer',
    });
    const appId = appRes.body.data.application._id;

    // User B cannot attach an interview to User A's application
    const forbiddenCreate = await agentB.post('/api/v1/interviews').send({
      applicationId: appId,
      round: 'Hijack Round',
      scheduledAt: '2026-12-21T10:00:00.000Z',
    });
    expect(forbiddenCreate.status).toBe(404);

    // User A creates an interview; User B cannot update or delete it
    const ownInterview = await agentA.post('/api/v1/interviews').send({
      applicationId: appId,
      round: 'HR Round',
      scheduledAt: '2026-12-21T10:00:00.000Z',
    });
    const interviewId = ownInterview.body.data.interview._id;

    const patchRes = await agentB.patch(`/api/v1/interviews/${interviewId}`).send({
      outcome: 'FAILED',
    });
    expect(patchRes.status).toBe(404);

    const deleteRes = await agentB.delete(`/api/v1/interviews/${interviewId}`);
    expect(deleteRes.status).toBe(404);
  });
});
