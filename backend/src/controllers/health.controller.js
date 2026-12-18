import mongoose from 'mongoose';

/**
 * Basic server health check
 */
export async function getHealth(req, res) {
  res.status(200).json({
    status: 'ok',
    service: 'campus-placement-portal-backend',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime())
  });
}

/**
 * Detailed MongoDB connection and collection health check
 */
export async function getDbHealth(req, res) {
  try {
    const isConnected = mongoose.connection.readyState === 1;
    const stateMap = {
      0: 'disconnected',
      1: 'connected',
      2: 'connecting',
      3: 'disconnecting'
    };

    if (!isConnected) {
      return res.status(503).json({
        status: 'error',
        database: {
          state: stateMap[mongoose.connection.readyState] || 'unknown',
          connected: false
        },
        timestamp: new Date().toISOString()
      });
    }

    const db = mongoose.connection.db;
    const collections = await db.listCollections().toArray();
    const collectionNames = collections.map(c => c.name).sort();

    // Gather count of documents in each collection
    const counts = {};
    let totalDocuments = 0;

    for (const name of collectionNames) {
      try {
        const count = await db.collection(name).countDocuments();
        counts[name] = count;
        totalDocuments += count;
      } catch {
        counts[name] = 0;
      }
    }

    res.status(200).json({
      status: 'ok',
      database: {
        state: 'connected',
        connected: true,
        name: mongoose.connection.name,
        host: mongoose.connection.host,
        port: mongoose.connection.port,
        collectionsCount: collectionNames.length,
        totalDocuments,
        collections: counts
      },
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message,
      timestamp: new Date().toISOString()
    });
  }
}

