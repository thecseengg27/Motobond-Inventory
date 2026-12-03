const env = require('./config/env');
const { connectDB, disconnectDB } = require('./config/db');
const app = require('./app');

let server;

async function start() {
  try {
    const dbInfo = await connectDB();
    console.log(`[Motobond Industries] Connected to MongoDB (${dbInfo.mode})`);

    server = app.listen(env.PORT, () => {
      console.log(
        `[Motobond Industries] API server running on http://localhost:${env.PORT}/api/v1`
      );
    });
  } catch (err) {
    console.error('[Motobond Industries] Failed to start server:', err);
    process.exit(1);
  }
}

async function shutdown(signal) {
  console.log(`\n[Motobond Industries] Received ${signal}. Shutting down gracefully...`);
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await disconnectDB();
  process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

start();
