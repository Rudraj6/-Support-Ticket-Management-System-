const net = require('node:net');
const path = require('node:path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../server/.env') });

const host = '127.0.0.1';
const port = Number(process.env.PORT || 5000);
const deadline = Date.now() + 30_000;

function waitForApi() {
  const socket = net.createConnection({ host, port });

  socket.once('connect', () => {
    socket.end();
    console.log(`API is ready on ${host}:${port}. Starting the client.`);
  });

  socket.once('error', () => {
    socket.destroy();

    if (Date.now() >= deadline) {
      console.error(`API did not start on ${host}:${port} within 30 seconds.`);
      process.exitCode = 1;
      return;
    }

    setTimeout(waitForApi, 250);
  });
}

console.log(`Waiting for the API on ${host}:${port} before starting the client...`);
waitForApi();
