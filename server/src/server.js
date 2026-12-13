const app = require('./app');
const { env, validateEnv } = require('./config/env');
const { connectDB, disconnectDB } = require('./config/db');

let server;

async function startServer() {
  try {
    validateEnv();
    await connectDB();

    server = app.listen(env.port, () => {
      console.log(`[Server] CareerTrack API listening on port ${env.port} (${env.nodeEnv})`);
    });
  } catch (err) {
    console.error(`[Server] Failed to start: ${err.message}`);
    process.exit(1);
  }
}

async function shutdown(signal) {
  console.log(`[Server] Received ${signal}. Shutting down gracefully...`);
  if (server) {
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  } else {
    await disconnectDB();
    process.exit(0);
  }
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

startServer();
