const request = require('supertest');
const { app, createUser, login } = require('./helpers');
const Ticket = require('../src/models/Ticket');

describe('ticket permissions', () => {
  test('a user cannot read, edit, or delete another user ticket', async () => {
    const owner = await createUser({ name: 'Owner User', email: 'owner@example.com' });
    await createUser({ name: 'Other User', email: 'other@example.com' });
    const ticket = await Ticket.create({
      title: 'Private request',
      description: 'This request belongs to another person.',
      createdBy: owner._id,
    });
    const cookie = await login('other@example.com');
    for (const response of await Promise.all([
      request(app).get(`/api/tickets/${ticket._id}`).set('Cookie', cookie),
      request(app)
        .patch(`/api/tickets/${ticket._id}`)
        .set('Cookie', cookie)
        .send({ title: 'Changed title' }),
      request(app).delete(`/api/tickets/${ticket._id}`).set('Cookie', cookie),
    ]))
      expect(response.status).toBe(404);
    expect(await Ticket.countDocuments({ _id: ticket._id })).toBe(1);
  });

  test('owners can create and list only their own tickets; status is forced to Open', async () => {
    const first = await createUser({ email: 'first@example.com' });
    const second = await createUser({ email: 'second@example.com' });
    const firstCookie = await login('first@example.com');
    const forbidden = await request(app).post('/api/tickets').set('Cookie', firstCookie).send({
      title: 'A valid support request',
      description: 'The app is not saving my new settings.',
      status: 'Resolved',
      createdBy: second._id,
      role: 'admin',
    });
    expect(forbidden.status).toBe(400);
    const created = await request(app).post('/api/tickets').set('Cookie', firstCookie).send({
      title: 'A valid support request',
      description: 'The app is not saving my new settings.',
    });
    expect(created.status).toBe(201);
    expect(created.body.data.ticket.status).toBe('Open');
    expect(created.body.data.ticket.createdBy).toBe(String(first._id));
    expect(created.body.data.ticket.role).toBeUndefined();
    const list = await request(app).get('/api/tickets').set('Cookie', firstCookie);
    expect(list.body.data.tickets).toHaveLength(1);
    expect(String(list.body.data.tickets[0].createdBy)).toBe(String(first._id));
  });

  test('owners cannot edit or delete tickets that are no longer Open', async () => {
    const owner = await createUser({ email: 'owner@example.com' });
    const ticket = await Ticket.create({
      title: 'Ticket already in progress',
      description: 'This request is being handled by support.',
      status: 'In Progress',
      createdBy: owner._id,
    });
    const cookie = await login('owner@example.com');
    const edit = await request(app)
      .patch(`/api/tickets/${ticket._id}`)
      .set('Cookie', cookie)
      .send({ title: 'Updated title' });
    const remove = await request(app).delete(`/api/tickets/${ticket._id}`).set('Cookie', cookie);
    expect(edit.status).toBe(403);
    expect(edit.body.message).toMatch(/Open status/);
    expect(remove.status).toBe(403);
    expect(await Ticket.countDocuments({ _id: ticket._id })).toBe(1);
  });

  test('regular users cannot access admin routes; admins can update a valid status', async () => {
    const user = await createUser({ email: 'user@example.com' });
    const admin = await createUser({
      name: 'Admin Person',
      email: 'admin@example.com',
      role: 'admin',
    });
    const ticket = await Ticket.create({
      title: 'A support ticket from user',
      description: 'Please help resolve my account question.',
      createdBy: user._id,
    });
    const userCookie = await login('user@example.com');
    const adminCookie = await login('admin@example.com');
    expect((await request(app).get('/api/admin/tickets').set('Cookie', userCookie)).status).toBe(
      403,
    );
    const updated = await request(app)
      .patch(`/api/admin/tickets/${ticket._id}/status`)
      .set('Cookie', adminCookie)
      .send({ status: 'Resolved' });
    expect(updated.status).toBe(200);
    expect(updated.body.data.ticket.status).toBe('Resolved');
    expect(updated.body.data.ticket.createdBy.email).toBe('user@example.com');
    const invalid = await request(app)
      .patch(`/api/admin/tickets/${ticket._id}/status`)
      .set('Cookie', adminCookie)
      .send({ status: 'Closed' });
    expect(invalid.status).toBe(400);
  });

  test('admin unfiltered list accepts empty filter parameters and includes user tickets', async () => {
    const owner = await createUser({ name: 'Ticket Owner', email: 'ticket-owner@example.com' });
    await createUser({ name: 'Support Admin', email: 'admin@example.com', role: 'admin' });
    await Ticket.create({
      title: 'Dashboard visibility issue',
      description: 'This ticket should appear in the admin queue.',
      createdBy: owner._id,
    });
    const adminCookie = await login('admin@example.com');

    const list = await request(app)
      .get('/api/admin/tickets?status=&priority=&search=&page=1&limit=8&sort=createdAt&order=desc')
      .set('Cookie', adminCookie);
    expect(list.status).toBe(200);
    expect(list.body.data.tickets).toHaveLength(1);
    expect(list.body.data.tickets[0].title).toBe('Dashboard visibility issue');
    expect(list.body.data.tickets[0].createdBy.email).toBe('ticket-owner@example.com');

    const stats = await request(app).get('/api/admin/stats').set('Cookie', adminCookie);
    expect(stats.body.data.stats).toEqual({ Open: 1, 'In Progress': 0, Resolved: 0, total: 1 });
  });

  test('admin list filters by status, priority, and escaped title search with pagination and sorting', async () => {
    const owner = await createUser({ name: 'Ticket Owner', email: 'ticket-owner@example.com' });
    await createUser({ name: 'Support Admin', email: 'admin@example.com', role: 'admin' });
    await Ticket.create([
      {
        title: 'Dashboard outage',
        description: 'The dashboard is unavailable for our team.',
        status: 'Open',
        priority: 'High',
        createdBy: owner._id,
      },
      {
        title: 'Billing question',
        description: 'Please explain the latest invoice charge.',
        status: 'Open',
        priority: 'Low',
        createdBy: owner._id,
      },
      {
        title: 'Dashboard fixed',
        description: 'The dashboard loads again after the update.',
        status: 'Resolved',
        priority: 'High',
        createdBy: owner._id,
      },
    ]);
    const adminCookie = await login('admin@example.com');

    const filtered = await request(app)
      .get(
        '/api/admin/tickets?status=Open&priority=High&search=dashboard&page=1&limit=1&sort=title&order=asc',
      )
      .set('Cookie', adminCookie);
    expect(filtered.status).toBe(200);
    expect(filtered.body.data.pagination).toMatchObject({ page: 1, limit: 1, total: 1, pages: 1 });
    expect(filtered.body.data.tickets.map((ticket) => ticket.title)).toEqual(['Dashboard outage']);

    const escapedSearch = await request(app)
      .get('/api/admin/tickets?search=%5B')
      .set('Cookie', adminCookie);
    expect(escapedSearch.status).toBe(200);
    expect(escapedSearch.body.data.pagination.total).toBe(0);
  });

  test('malformed ids return 400 and missing records return 404', async () => {
    await createUser({ email: 'owner@example.com' });
    const cookie = await login('owner@example.com');
    expect((await request(app).get('/api/tickets/not-an-id').set('Cookie', cookie)).status).toBe(
      400,
    );
    expect(
      (await request(app).get('/api/tickets/000000000000000000000000').set('Cookie', cookie))
        .status,
    ).toBe(404);
  });
});
