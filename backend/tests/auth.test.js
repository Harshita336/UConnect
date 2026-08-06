const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

const app = require('../app');
const User = require('../models/User');

let mongoServer;

beforeAll(async () => {
  process.env.JWT_SECRET = 'test-secret';
  process.env.JWT_EXPIRES_IN = '1h';

  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

beforeEach(async () => {
  await User.deleteMany({});
});

describe('Auth API', () => {
  test('POST /api/auth/signup returns token and user', async () => {
    const response = await request(app)
      .post('/api/auth/signup')
      .send({
        name: 'Test User',
        email: 'test@example.com',
        password: 'strongpass123',
      });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.token).toBeTruthy();
    expect(response.body.data.user.email).toBe('test@example.com');
  });

  test('POST /api/auth/login-password returns token for valid credentials', async () => {
    await request(app)
      .post('/api/auth/signup')
      .send({
        name: 'Login User',
        email: 'login@example.com',
        password: 'strongpass123',
      });

    const response = await request(app)
      .post('/api/auth/login-password')
      .send({
        email: 'login@example.com',
        password: 'strongpass123',
      });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.token).toBeTruthy();
    expect(response.body.data.user.email).toBe('login@example.com');
  });

  test('GET /api/auth/profile returns user for valid token', async () => {
    const signupResponse = await request(app)
      .post('/api/auth/signup')
      .send({
        name: 'Profile User',
        email: 'profile@example.com',
        password: 'strongpass123',
      });

    const token = signupResponse.body.data.token;

    const response = await request(app)
      .get('/api/auth/profile')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.email).toBe('profile@example.com');
  });

  test('GET /api/auth/profile returns 401 without token', async () => {
    const response = await request(app)
      .get('/api/auth/profile');

    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
  });
});
