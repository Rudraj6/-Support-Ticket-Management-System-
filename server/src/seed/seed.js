const { loadEnv } = require('../config/env');
const connectDB = require('../config/db');
const mongoose = require('mongoose');
const User = require('../models/User');
const Ticket = require('../models/Ticket');

const examples = [
  [
    'Cannot reset my password',
    'The reset link says it has expired even though I requested it a minute ago.',
    'High',
    'Open',
  ],
  [
    'Invoice for last month',
    'Could you send me a copy of the invoice for my latest subscription payment?',
    'Low',
    'In Progress',
  ],
  [
    'App crashes on startup',
    'The desktop app closes as soon as I open it after yesterday’s update.',
    'High',
    'Open',
  ],
  [
    'Update my account email',
    'I need help changing the email address connected to my account.',
    'Medium',
    'Resolved',
  ],
  [
    'Export report to CSV',
    'The report export ends without downloading a file in Chrome.',
    'Medium',
    'In Progress',
  ],
  [
    'Two factor code not arriving',
    'I am not receiving the authentication code on my phone.',
    'High',
    'Open',
  ],
  [
    'Request additional seat',
    'Please help me add one more member to our workspace plan.',
    'Low',
    'Resolved',
  ],
  ['Notification settings', 'I still receive updates for tickets I have muted.', 'Low', 'Open'],
  [
    'Slow loading dashboard',
    'The dashboard takes more than thirty seconds to show any results.',
    'High',
    'In Progress',
  ],
  [
    'Close my account',
    'I would like to close my old account and confirm what happens to its data.',
    'Medium',
    'Open',
  ],
  [
    'Mobile layout issue',
    'The submit button overlaps the ticket description on my phone.',
    'Medium',
    'Resolved',
  ],
  ['Payment declined', 'My card is valid but payment fails when I try to renew.', 'High', 'Open'],
  [
    'Add a profile photo',
    'I cannot save a new profile picture from the account settings.',
    'Low',
    'In Progress',
  ],
  [
    'Team invite is missing',
    'A coworker accepted an invite but does not appear in our team list.',
    'Medium',
    'Open',
  ],
  [
    'Wrong timezone in dates',
    'Ticket timestamps appear three hours ahead of my local time.',
    'Low',
    'Resolved',
  ],
];

async function ensureAccount(account) {
  // Only the seed script reads the password hash because it must keep the configured admin password current.
  const query = User.findOne({ email: account.email });
  if (account.role === 'admin') query.select('+password');
  const user = await query;
  if (!user) return User.create(account);

  let changed = false;
  if (user.role !== account.role) {
    user.role = account.role;
    changed = true;
  }
  if (user.name !== account.name) {
    user.name = account.name;
    changed = true;
  }
  if (account.role === 'admin' && !(await user.comparePassword(account.password))) {
    user.password = account.password;
    changed = true;
  }
  if (changed) await user.save();
  return user;
}

async function seed() {
  const config = loadEnv();
  if (!config.adminEmail || !config.adminPassword)
    throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD are required to seed.');
  if (config.adminPassword.length < 12)
    throw new Error('ADMIN_PASSWORD must contain at least 12 characters.');
  await connectDB(config.mongoUri);

  const accounts = [
    {
      name: 'Support Admin',
      email: config.adminEmail.toLowerCase(),
      password: config.adminPassword,
      role: 'admin',
    },
    { name: 'Alex Morgan', email: 'alex@example.com', password: 'UserDemoPass123!', role: 'user' },
    { name: 'Sam Taylor', email: 'sam@example.com', password: 'UserDemoPass123!', role: 'user' },
  ];
  const users = {};
  for (const account of accounts) {
    users[account.email] = await ensureAccount(account);
  }

  for (const [index, [title, description, priority, status]] of examples.entries()) {
    const account = index % 2 === 0 ? accounts[1] : accounts[2];
    const createdBy = users[account.email]._id;
    const existing = await Ticket.findOne({ title, createdBy });
    if (!existing) await Ticket.create({ title, description, priority, status, createdBy });
  }
  console.log(
    `Seed complete. Admin: ${accounts[0].email}; demo users: alex@example.com and sam@example.com.`,
  );
}

if (require.main === module) {
  seed()
    .catch((error) => {
      console.error('Seed failed:', error.message);
      process.exitCode = 1;
    })
    .finally(async () => {
      await mongoose.connection.close();
    });
}

module.exports = { ensureAccount };
