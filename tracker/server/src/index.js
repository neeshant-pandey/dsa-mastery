import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Load environment variables
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '..', '..', '.env') });

// Import routes
import patternsRouter from './routes/patterns.js';
import problemsRouter from './routes/problems.js';
import syncRouter from './routes/sync.js';
import recommendRouter from './routes/recommend.js';
import statsRouter from './routes/stats.js';
import aiRouter from './routes/ai.js';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/patterns', patternsRouter);
app.use('/api/problems', problemsRouter);
app.use('/api/sync', syncRouter);
app.use('/api/recommend', recommendRouter);
app.use('/api/stats', statsRouter);
app.use('/api/ai', aiRouter);

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handling
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong!' });
});

app.listen(PORT, () => {
    console.log(`🚀 DSA Trainer API running on http://localhost:${PORT}`);
});

export default app;
