const request = require('supertest');
const createApp = require('../src/app');
const User = require('../src/models/User');
const resetLinks = new Map();

const config = {
  nodeEnv: 'test',
  jwtSecret: 'test-secret-that-is-long-enough-for-secure-testing',
  jwtExpiresIn: '7d',
  clientUrl: 'http://localhost:5173',
};
const app = createApp(config, {
  sendPasswordResetEmail: async ({ email, resetUrl }) => resetLinks.set(email, resetUrl),
});

async function createUser({
  name = 'Test User',
  email,
  password = 'UserPassword123!',
  role = 'user',
}) {
  const user = await User.create({ name, email, password, role });
  return user;
}
async function login(email, password = 'UserPassword123!') {
  const response = await request(app).post('/api/auth/login').send({ email, password });
  return response.headers['set-cookie']?.[0];
}

module.exports = { app, createUser, login, resetLinks };
