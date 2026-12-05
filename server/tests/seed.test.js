const User = require('../src/models/User');
const { ensureAccount } = require('../src/seed/seed');

describe('admin seeding', () => {
  test('updates an existing administrator to the credentials configured for the seed', async () => {
    await User.create({
      name: 'Old Admin',
      email: 'admin@example.com',
      password: 'OldPassword123!',
      role: 'user',
    });

    const admin = await ensureAccount({
      name: 'Support Admin',
      email: 'admin@example.com',
      password: 'NewAdminPassword456!',
      role: 'admin',
    });
    const saved = await User.findById(admin._id).select('+password');

    expect(saved.name).toBe('Support Admin');
    expect(saved.role).toBe('admin');
    expect(await saved.comparePassword('NewAdminPassword456!')).toBe(true);
    expect(await saved.comparePassword('OldPassword123!')).toBe(false);
  });

  test('leaves existing demo user passwords unchanged', async () => {
    await User.create({
      name: 'Alex Morgan',
      email: 'alex@example.com',
      password: 'ExistingUserPassword123!',
      role: 'user',
    });

    const user = await ensureAccount({
      name: 'Alex Morgan',
      email: 'alex@example.com',
      password: 'UserDemoPass123!',
      role: 'user',
    });
    const saved = await User.findById(user._id).select('+password');

    expect(await saved.comparePassword('ExistingUserPassword123!')).toBe(true);
    expect(await saved.comparePassword('UserDemoPass123!')).toBe(false);
  });
});
