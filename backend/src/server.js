import { ENV } from './config/env.js';
import app from './app.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';
import { StorageService } from './services/storage.service.js';

const PORT = ENV.PORT || 5000;

async function startServer() {
  try {
    console.info('[Server] Initializing Campus Placement Coordination Portal Backend...');
    await connectDatabase();
    await StorageService.init();

    const server = app.listen(PORT, () => {
      console.info(`[Server] Express server listening on http://localhost:${PORT}`);
      console.info(`[Server] Health check:    http://localhost:${PORT}/api/health`);
      console.info(`[Server] Database health: http://localhost:${PORT}/api/db/health`);
    });

    // Graceful Shutdown
    const shutdown = async (signal) => {
      console.info(`\n[Server] Received ${signal}. Shutting down gracefully...`);
      server.close(async () => {
        console.info('[Server] HTTP server closed.');
        await disconnectDatabase();
        process.exit(0);
      });
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
  } catch (error) {
    console.error('[Server] Fatal startup failure:', error);
    process.exit(1);
  }
}

startServer();
