import express from 'express';
import db from '../db/database.js';
import { syncFromLeetCode } from '../services/leetcode.js';

const router = express.Router();

/**
 * POST /api/sync
 * Trigger LeetCode sync
 */
router.post('/', async (req, res) => {
    try {
        const { recent = false } = req.body;
        const result = await syncFromLeetCode(recent);

        // Log the sync
        const stmt = db.prepare(`
      INSERT INTO sync_log (problems_added, problems_updated)
      VALUES (?, ?)
    `);
        stmt.run(result.added, result.updated);

        res.json({
            success: true,
            message: `Sync complete: ${result.added} new, ${result.updated} updated`,
            ...result
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Sync failed', details: err.message });
    }
});

/**
 * GET /api/sync/status
 * Get last sync info
 */
router.get('/status', (req, res) => {
    try {
        const lastSync = db.prepare(`
      SELECT * FROM sync_log ORDER BY synced_at DESC LIMIT 1
    `).get();

        const totalProblems = db.prepare('SELECT COUNT(*) as count FROM problems').get();
        const solvedProblems = db.prepare('SELECT COUNT(*) as count FROM user_progress').get();

        res.json({
            last_sync: lastSync || null,
            total_problems: totalProblems.count,
            solved_problems: solvedProblems.count
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to get sync status' });
    }
});

export default router;
