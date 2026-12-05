const request = require('supertest');
const { app, createUser, login } = require('./helpers');

describe('authentication', () => {
  test('registration always creates a user even if the body requests admin', async () => {
    const response = await request(app).post('/api/auth/register').send({
      name: 'Riley Sample',
      email: 'riley@example.com',
      password: 'UserPassword123!',
      role: 'admin',
    });
    expect(response.status).toBe(201);
    expect(response.body.data.user.role).toBe('user');
    expect(response.body.data.user.password).toBeUndefined();
  });

  test('login sets an httpOnly lax cookie, me restores the session, and logout clears it', async () => {
    await createUser({ email: 'person@example.com' });
    const response = await request(app)
      .post('/api/auth/login')
      .send({ email: 'person@example.com', password: 'UserPassword123!' });
    expect(response.status).toBe(200);
    expect(response.headers['set-cookie'][0]).toMatch(/HttpOnly/i);
    expect(response.headers['set-cookie'][0]).toMatch(/SameSite=Lax/i);
    const cookie = response.headers['set-cookie'][0].split(';')[0];
    const me = await request(app).get('/api/auth/me').set('Cookie', cookie);
    expect(me.body.data.user.email).toBe('person@example.com');
    const logout = await request(app).post('/api/auth/logout').set('Cookie', cookie);
    expect(logout.status).toBe(200);
    expect(logout.headers['set-cookie'][0]).toMatch(/Expires=/i);
  });

  test('returns a generic message for a wrong password', async () => {
    await createUser({ email: 'person@example.com' });
    const response = await request(app)
      .post('/api/auth/login')
      .send({ email: 'person@example.com', password: 'wrong-password' });
    expect(response.status).toBe(401);
    expect(response.body.message).toBe('Invalid email or password.');
  });

  test('validates registration input with field errors', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({ name: 'A', email: 'not-an-email', password: 'short' });
    expect(response.status).toBe(400);
    expect(response.body.errors.map((item) => item.field)).toEqual(
      expect.arrayContaining(['name', 'email', 'password']),
    );
  });

  test('rejects unauthenticated requests', async () => {
    const response = await request(app).get('/api/tickets');
    expect(response.status).toBe(401);
    const me = await request(app).get('/api/auth/me');
    expect(me.status).toBe(401);
  });
});
