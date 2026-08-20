const request = require('supertest');
const app = require('../src/app');
const { sequelize } = require('../src/config/database');
const { Feedback } = require('../src/models');

describe('feedback API', () => {
  let accessToken;
  const testEmail = `feedback-${Date.now()}@example.com`;
  const testStudent = `Rahul-${Date.now()}`;
  const configuredApiKey = process.env.OPENAI_API_KEY;

  beforeAll(async () => {
    delete process.env.OPENAI_API_KEY;
    await sequelize.sync();
    const response = await request(app)
      .post('/api/v1/auth/register')
      .send({ name: 'Feedback Student', email: testEmail, password: 'Password123!' });
    accessToken = response.body.accessToken;
  }, 30000);

  afterAll(async () => {
    process.env.OPENAI_API_KEY = configuredApiKey;
    await Feedback.destroy({ where: { studentName: testStudent } });
    await require('../src/models/User').destroy({ where: { email: testEmail } });
    await sequelize.close();
  });

  it('stores submitted feedback and returns database-backed stats', async () => {
    const created = await request(app)
      .post('/api/v1/feedback')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        studentName: testStudent,
        course: 'Web Development',
        rating: 4,
        feedback: 'The teaching was good, but we need more practical examples.',
      });

    expect(created.status).toBe(201);
    expect(created.body.data.id).toBeTruthy();
    expect(created.body.data.sentiment).toBe('Positive');
    expect(created.body.data.confidence).toBeGreaterThan(0.5);
    expect(await Feedback.count()).toBeGreaterThanOrEqual(1);

    const stats = await request(app)
      .get('/api/v1/feedback/stats')
      .set('Authorization', `Bearer ${accessToken}`);

    expect(stats.status).toBe(200);
    expect(stats.body.data.total).toBeGreaterThanOrEqual(1);
    expect(stats.body.data.activeStudents).toBeGreaterThanOrEqual(1);
    expect(stats.body.data.analyzed).toBe(stats.body.data.total);
    expect(stats.body.data.sentimentCounts.Positive).toBeGreaterThanOrEqual(1);
  }, 30000);
});
