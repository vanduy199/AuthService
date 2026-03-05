const request = require('supertest');
const jwt = require('jsonwebtoken');

process.env.JWT_ACCESS_SECRET = 'test_access_secret';
process.env.JWT_REFRESH_SECRET = 'test_refresh_secret';
process.env.JWT_ACCESS_EXPIRES_IN = '15m';
process.env.JWT_REFRESH_EXPIRES_IN = '7d';
process.env.BCRYPT_SALT_ROUNDS = '1';

jest.mock('../src/config/db', () => ({
  connectDB: jest.fn().mockResolvedValue(undefined),
  disconnectDB: jest.fn().mockResolvedValue(undefined),
}));
jest.mock('../src/models/userModel');

const User = require('../src/models/userModel');
const app = require('../src/app');

beforeEach(() => jest.clearAllMocks());

describe('Health', () => {
  it('GET /health returns 200', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});

describe('POST /api/auth/register', () => {
  it('registers a new user', async () => {
    User.findOne.mockResolvedValue(null);
    User.create.mockResolvedValue({
      _id: 'uid1',
      email: 'test@example.com',
      role: 'employee',
    });

    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'test@example.com', password: 'password123' });

    expect(res.status).toBe(201);
    expect(res.body.user.email).toBe('test@example.com');
    expect(res.body.user.role).toBe('employee');
  });

  it('returns 422 for invalid email', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'not-an-email', password: 'password123' });
    expect(res.status).toBe(422);
  });

  it('returns 422 for short password', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'test@example.com', password: 'short' });
    expect(res.status).toBe(422);
  });

  it('returns 409 when email already registered', async () => {
    User.findOne.mockResolvedValue({ email: 'dup@example.com' });

    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'dup@example.com', password: 'password123' });
    expect(res.status).toBe(409);
  });

  it('registers a user with manager role', async () => {
    User.findOne.mockResolvedValue(null);
    User.create.mockResolvedValue({
      _id: 'uid2',
      email: 'manager@example.com',
      role: 'manager',
    });

    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'manager@example.com', password: 'password123', role: 'manager' });
    expect(res.status).toBe(201);
    expect(res.body.user.role).toBe('manager');
  });
});

describe('POST /api/auth/login', () => {
  const mockUser = {
    _id: 'uid1',
    email: 'login@example.com',
    role: 'employee',
    isActive: true,
    refreshToken: null,
    comparePassword: jest.fn(),
    save: jest.fn().mockResolvedValue(undefined),
  };

  it('logs in with valid credentials', async () => {
    mockUser.comparePassword.mockResolvedValue(true);
    User.findOne.mockReturnValue({ select: jest.fn().mockResolvedValue(mockUser) });

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'login@example.com', password: 'password123' });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('accessToken');
    expect(res.body).toHaveProperty('refreshToken');
  });

  it('returns 401 for wrong password', async () => {
    mockUser.comparePassword.mockResolvedValue(false);
    User.findOne.mockReturnValue({ select: jest.fn().mockResolvedValue(mockUser) });

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'login@example.com', password: 'wrongpassword' });
    expect(res.status).toBe(401);
  });

  it('returns 401 for unknown email', async () => {
    User.findOne.mockReturnValue({ select: jest.fn().mockResolvedValue(null) });

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nobody@example.com', password: 'password123' });
    expect(res.status).toBe(401);
  });
});

describe('POST /api/auth/refresh-token', () => {
  it('returns new tokens with valid refresh token', async () => {
    const payload = { id: 'uid1', email: 'refresh@example.com', role: 'employee' };
    const token = jwt.sign(payload, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' });

    const mockUser = {
      _id: 'uid1',
      email: 'refresh@example.com',
      role: 'employee',
      refreshToken: token,
      save: jest.fn().mockResolvedValue(undefined),
    };
    User.findById.mockReturnValue({ select: jest.fn().mockResolvedValue(mockUser) });

    const res = await request(app)
      .post('/api/auth/refresh-token')
      .send({ refreshToken: token });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('accessToken');
    expect(res.body).toHaveProperty('refreshToken');
  });

  it('returns 400 when refresh token missing', async () => {
    const res = await request(app).post('/api/auth/refresh-token').send({});
    expect(res.status).toBe(400);
  });

  it('returns 401 for invalid refresh token', async () => {
    const res = await request(app)
      .post('/api/auth/refresh-token')
      .send({ refreshToken: 'invalidtoken' });
    expect(res.status).toBe(401);
  });
});

describe('POST /api/auth/logout', () => {
  it('logs out with valid refresh token', async () => {
    const mockUser = {
      refreshToken: 'sometoken',
      save: jest.fn().mockResolvedValue(undefined),
    };
    User.findOne.mockReturnValue({ select: jest.fn().mockResolvedValue(mockUser) });

    const res = await request(app)
      .post('/api/auth/logout')
      .send({ refreshToken: 'sometoken' });
    expect(res.status).toBe(200);
  });

  it('returns 400 when refresh token missing', async () => {
    const res = await request(app).post('/api/auth/logout').send({});
    expect(res.status).toBe(400);
  });
});

describe('GET /api/auth/me', () => {
  it('returns current user with valid token', async () => {
    const payload = { id: 'uid1', email: 'me@example.com', role: 'employee' };
    const token = jwt.sign(payload, process.env.JWT_ACCESS_SECRET, { expiresIn: '15m' });

    User.findById.mockResolvedValue({ _id: 'uid1', email: 'me@example.com', role: 'employee' });

    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.email).toBe('me@example.com');
  });

  it('returns 401 without token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  it('returns 401 with invalid token', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer invalidtoken');
    expect(res.status).toBe(401);
  });
});
