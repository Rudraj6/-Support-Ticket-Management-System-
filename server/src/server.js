const mongoose = require('mongoose');
const { loadEnv } = require('./config/env');
const connectDB = require('./config/db');
const createApp = require('./app');

async function start() {
  const config = loadEnv();
  await connectDB(config.mongoUri);
  const server = createApp(config).listen(config.port, () =>
    console.log(`Support Desk API listening on port ${config.port}`),
  );

  const shutdown = async () => {
    server.close(async () => {
      await mongoose.connection.close();
      process.exit(0);
    });
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

start().catch((error) => {
  console.error('Unable to start the server:', error.message);
  process.exit(1);
});
