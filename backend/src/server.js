import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import { createApp } from './app.js';
import { engineName } from './services/ai.js';

async function start() {
  try {
    await connectDB();
  } catch (err) {
    console.error('[db] Could not connect to MongoDB:', err.message);
    console.error('    Check MONGODB_URI in backend/.env and make sure MongoDB is running.');
    process.exit(1);
  }
  createApp().listen(env.port, () => {
    console.log(`[api] navvi.ai API running on http://localhost:${env.port}`);
    console.log(`[api] AI engine: ${engineName() === 'claude' ? `Claude (${env.anthropicModel})` : 'built-in (set ANTHROPIC_API_KEY to use Claude)'}`);
  });
}

start();
