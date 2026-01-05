import express from 'express';
import db from '../db/database.js';

const router = express.Router();

/**
 * GET /api/problems
 * List all problems with optional filters
 */
router.get('/', (req, res) => {
    try {
        const { pattern_id, difficulty, solved, unmapped, limit = 100, offset = 0 } = req.query;

        let query = `
      SELECT 
        prob.*,
        p.name as pattern_name,
        p.pattern_number,
        c.name as category_name,
        up.solved_at,
        up.solved_without_hints,
        up.time_taken_minutes,
        up.notes
      FROM problems prob
      LEFT JOIN patterns p ON p.id = prob.pattern_id
      LEFT JOIN categories c ON c.id = p.category_id
      LEFT JOIN user_progress up ON up.problem_id = prob.id
      WHERE 1=1
    `;
        const params = [];

        if (pattern_id) {
            query += ' AND (prob.pattern_id = ? OR p.pattern_number = ?)';
            params.push(pattern_id, pattern_id);
        }

        if (difficulty) {
            query += ' AND prob.difficulty = ?';
            params.push(difficulty);
        }

        if (solved === 'true') {
            query += ' AND up.id IS NOT NULL';
        } else if (solved === 'false') {
            query += ' AND up.id IS NULL';
        }

        if (unmapped === 'true') {
            query += ' AND prob.pattern_id IS NULL';
        }

        query += ' ORDER BY prob.leetcode_id LIMIT ? OFFSET ?';
        params.push(parseInt(limit), parseInt(offset));

        const problems = db.prepare(query).all(...params);

        // Get total count
        let countQuery = `
      SELECT COUNT(*) as total
      FROM problems prob
      LEFT JOIN patterns p ON p.id = prob.pattern_id
      LEFT JOIN user_progress up ON up.problem_id = prob.id
      WHERE 1=1
    `;
        const countParams = [];

        if (pattern_id) {
            countQuery += ' AND (prob.pattern_id = ? OR p.pattern_number = ?)';
            countParams.push(pattern_id, pattern_id);
        }
        if (difficulty) {
            countQuery += ' AND prob.difficulty = ?';
            countParams.push(difficulty);
        }
        if (solved === 'true') {
            countQuery += ' AND up.id IS NOT NULL';
        } else if (solved === 'false') {
            countQuery += ' AND up.id IS NULL';
        }
        if (unmapped === 'true') {
            countQuery += ' AND prob.pattern_id IS NULL';
        }

        const { total } = db.prepare(countQuery).get(...countParams);

        res.json({
            problems: problems.map(p => ({
                ...p,
                tags: p.tags ? JSON.parse(p.tags) : [],
                is_solved: !!p.solved_at
            })),
            total,
            limit: parseInt(limit),
            offset: parseInt(offset)
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch problems' });
    }
});

/**
 * GET /api/problems/:id
 * Get problem details
 */
router.get('/:id', (req, res) => {
    try {
        const problem = db.prepare(`
      SELECT 
        prob.*,
        p.name as pattern_name,
        p.pattern_number,
        c.name as category_name,
        up.solved_at,
        up.solved_without_hints,
        up.time_taken_minutes,
        up.notes
      FROM problems prob
      LEFT JOIN patterns p ON p.id = prob.pattern_id
      LEFT JOIN categories c ON c.id = p.category_id
      LEFT JOIN user_progress up ON up.problem_id = prob.id
      WHERE prob.id = ? OR prob.leetcode_id = ?
    `).get(req.params.id, req.params.id);

        if (!problem) {
            return res.status(404).json({ error: 'Problem not found' });
        }

        res.json({
            ...problem,
            tags: problem.tags ? JSON.parse(problem.tags) : [],
            is_solved: !!problem.solved_at
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch problem' });
    }
});

/**
 * POST /api/problems
 * Add a new problem
 */
router.post('/', (req, res) => {
    try {
        const { leetcode_id, title, slug, difficulty, tags, url, pattern_id } = req.body;

        if (!leetcode_id || !title) {
            return res.status(400).json({ error: 'leetcode_id and title are required' });
        }

        const stmt = db.prepare(`
      INSERT INTO problems (leetcode_id, title, slug, difficulty, tags, url, pattern_id)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

        const result = stmt.run(
            leetcode_id,
            title,
            slug || title.toLowerCase().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-'),
            difficulty,
            tags ? JSON.stringify(tags) : null,
            url || `https://leetcode.com/problems/${slug}/`,
            pattern_id
        );

        res.status(201).json({
            success: true,
            id: result.lastInsertRowid
        });
    } catch (err) {
        if (err.message.includes('UNIQUE constraint')) {
            return res.status(409).json({ error: 'Problem already exists' });
        }
        console.error(err);
        res.status(500).json({ error: 'Failed to add problem' });
    }
});

/**
 * POST /api/problems/practice
 * Add a practice problem to a pattern (fetches details from LeetCode if needed)
 */
router.post('/practice', async (req, res) => {
    try {
        const { leetcode_id, pattern_id, title, slug, difficulty } = req.body;

        if (!leetcode_id || !pattern_id) {
            return res.status(400).json({ error: 'leetcode_id and pattern_id are required' });
        }

        // Check if problem already exists
        const existing = db.prepare('SELECT id FROM problems WHERE leetcode_id = ?').get(leetcode_id);
        if (existing) {
            return res.status(409).json({ error: 'Problem already exists' });
        }

        // Get pattern
        const pattern = db.prepare('SELECT id FROM patterns WHERE id = ? OR pattern_number = ?')
            .get(pattern_id, pattern_id);
        if (!pattern) {
            return res.status(404).json({ error: 'Pattern not found' });
        }

        // Use provided title/slug or generate from leetcode_id
        const problemTitle = title || `LeetCode #${leetcode_id}`;
        const problemSlug = slug || `leetcode-${leetcode_id}`;
        const url = `https://leetcode.com/problems/${problemSlug}/`;

        const stmt = db.prepare(`
            INSERT INTO problems (leetcode_id, title, slug, difficulty, url, pattern_id, problem_type, is_from_md)
            VALUES (?, ?, ?, ?, ?, ?, 'practice', 0)
        `);

        const result = stmt.run(leetcode_id, problemTitle, problemSlug, difficulty, url, pattern.id);

        res.status(201).json({
            success: true,
            id: result.lastInsertRowid,
            message: `Added practice problem ${leetcode_id} to pattern ${pattern_id}`
        });
    } catch (err) {
        if (err.message.includes('UNIQUE constraint')) {
            return res.status(409).json({ error: 'Problem already exists' });
        }
        console.error(err);
        res.status(500).json({ error: 'Failed to add practice problem' });
    }
});

/**
 * PUT /api/problems/:id/pattern
 * Assign problem to a pattern
 */
router.put('/:id/pattern', (req, res) => {
    try {
        const { pattern_id } = req.body;
        const problemId = req.params.id;

        // Verify pattern exists
        if (pattern_id) {
            const pattern = db.prepare('SELECT id FROM patterns WHERE id = ? OR pattern_number = ?')
                .get(pattern_id, pattern_id);
            if (!pattern) {
                return res.status(404).json({ error: 'Pattern not found' });
            }
        }

        const stmt = db.prepare(`
      UPDATE problems 
      SET pattern_id = (SELECT id FROM patterns WHERE id = ? OR pattern_number = ? LIMIT 1)
      WHERE id = ? OR leetcode_id = ?
    `);

        const result = stmt.run(pattern_id, pattern_id, problemId, problemId);

        if (result.changes === 0) {
            return res.status(404).json({ error: 'Problem not found' });
        }

        res.json({ success: true, message: 'Pattern assigned' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to assign pattern' });
    }
});

/**
 * POST /api/problems/:id/solve
 * Mark problem as solved
 */
router.post('/:id/solve', (req, res) => {
    try {
        const { solved_without_hints = true, time_taken_minutes, notes } = req.body;
        const problemId = req.params.id;

        // Get problem ID (might be leetcode_id)
        const problem = db.prepare('SELECT id FROM problems WHERE id = ? OR leetcode_id = ?')
            .get(problemId, problemId);

        if (!problem) {
            return res.status(404).json({ error: 'Problem not found' });
        }

        const stmt = db.prepare(`
      INSERT INTO user_progress (problem_id, solved_without_hints, time_taken_minutes, notes)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(problem_id) DO UPDATE SET
        solved_at = CURRENT_TIMESTAMP,
        solved_without_hints = excluded.solved_without_hints,
        time_taken_minutes = COALESCE(excluded.time_taken_minutes, time_taken_minutes),
        notes = COALESCE(excluded.notes, notes)
    `);

        stmt.run(problem.id, solved_without_hints ? 1 : 0, time_taken_minutes, notes);

        res.json({ success: true, message: 'Problem marked as solved' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to mark problem as solved' });
    }
});

/**
 * DELETE /api/problems/:id/solve
 * Remove solved status from problem
 */
router.delete('/:id/solve', (req, res) => {
    try {
        const problemId = req.params.id;

        const problem = db.prepare('SELECT id FROM problems WHERE id = ? OR leetcode_id = ?')
            .get(problemId, problemId);

        if (!problem) {
            return res.status(404).json({ error: 'Problem not found' });
        }

        db.prepare('DELETE FROM user_progress WHERE problem_id = ?').run(problem.id);

        res.json({ success: true, message: 'Solved status removed' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to remove solved status' });
    }
});

export default router;
