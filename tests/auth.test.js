const request = require('supertest');
const app = require('../src/app');
const { sequelize } = require('../src/config/database');
const { User } = require('../src/models');

describe('auth API', () => {
  beforeAll(async () => {
    await sequelize.sync();
  }, 30000);

  afterAll(async () => {
    await User.destroy({ where: { email: ['testuser@example.com', 'db-user@example.com'] } });
    await sequelize.close();
  });

  it('returns health status', async () => {
    const response = await request(app).get('/api/v1/health');
    expect(response.status).toBe(200);
    expect(response.body.status).toBe('ok');
  });

  it('registers a new user and returns tokens', async () => {
    const response = await request(app)
      .post('/api/v1/auth/register')
      .send({ name: 'Test User', email: 'testuser@example.com', password: 'Password123!' });

    expect(response.status).toBe(201);
    expect(response.body.user.email).toBe('testuser@example.com');
    expect(response.body.accessToken).toBeTruthy();
    expect(response.body.refreshToken).toBeTruthy();
  });

  it('logs in a registered user', async () => {
    const response = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'testuser@example.com', password: 'Password123!' });

    expect(response.status).toBe(200);
    expect(response.body.user.email).toBe('testuser@example.com');
    expect(response.body.accessToken).toBeTruthy();
  });

  it('authenticates a user stored directly in Neon/Postgres', async () => {
    await User.destroy({ where: { email: 'db-user@example.com' } });

    const created = await User.create({
      name: 'Database User',
      email: 'db-user@example.com',
      password: 'Password123!',
      role: 'user',
    });

    expect(created.email).toBe('db-user@example.com');

    const response = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'db-user@example.com', password: 'Password123!' });

    expect(response.status).toBe(200);
    expect(response.body.user.email).toBe('db-user@example.com');
    expect(response.body.accessToken).toBeTruthy();
  });
});
