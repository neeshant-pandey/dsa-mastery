import express from 'express';
import db from '../db/database.js';

const router = express.Router();

/**
 * GET /api/patterns
 * List all patterns with progress stats, grouped by category
 */
router.get('/', (req, res) => {
    try {
        const categories = db.prepare(`
      SELECT id, name, order_num FROM categories ORDER BY order_num
    `).all();

        const result = categories.map(category => {
            const patterns = db.prepare(`
        SELECT 
          p.id,
          p.pattern_number,
          p.name,
          p.is_confident,
          p.confident_since,
          p.leetcode_tags,
          COUNT(DISTINCT prob.id) as total_problems,
          COUNT(DISTINCT up.id) as solved_problems
        FROM patterns p
        LEFT JOIN problems prob ON prob.pattern_id = p.id
        LEFT JOIN user_progress up ON up.problem_id = prob.id
        WHERE p.category_id = ?
        GROUP BY p.id
        ORDER BY p.pattern_number
      `).all(category.id);

            // Get per-difficulty stats for each pattern
            const patternsWithStats = patterns.map(pattern => {
                const difficultyStats = db.prepare(`
          SELECT 
            prob.difficulty,
            COUNT(*) as total,
            COUNT(up.id) as solved
          FROM problems prob
          LEFT JOIN user_progress up ON up.problem_id = prob.id
          WHERE prob.pattern_id = ?
          GROUP BY prob.difficulty
        `).all(pattern.id);

                const progress = {
                    easy: { solved: 0, total: 0 },
                    medium: { solved: 0, total: 0 },
                    hard: { solved: 0, total: 0 }
                };

                difficultyStats.forEach(stat => {
                    if (stat.difficulty) {
                        const key = stat.difficulty.toLowerCase();
                        progress[key] = { solved: stat.solved, total: stat.total };
                    }
                });

                // Determine mastery status
                let mastery_status = 'not_started';
                if (pattern.solved_problems > 0) {
                    mastery_status = pattern.is_confident ? 'mastered' : 'in_progress';
                }

                return {
                    ...pattern,
                    leetcode_tags: pattern.leetcode_tags ? JSON.parse(pattern.leetcode_tags) : [],
                    progress,
                    mastery_status
                };
            });

            return {
                id: category.id,
                name: category.name,
                patterns: patternsWithStats
            };
        });

        res.json({ categories: result });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch patterns' });
    }
});

/**
 * GET /api/patterns/:id
 * Get pattern details with all problems
 */
router.get('/:id', (req, res) => {
    try {
        const pattern = db.prepare(`
      SELECT 
        p.*,
        c.name as category_name
      FROM patterns p
      JOIN categories c ON c.id = p.category_id
      WHERE p.id = ? OR p.pattern_number = ?
    `).get(req.params.id, req.params.id);

        if (!pattern) {
            return res.status(404).json({ error: 'Pattern not found' });
        }

        const problems = db.prepare(`
      SELECT 
        prob.*,
        up.solved_at,
        up.solved_without_hints,
        up.time_taken_minutes,
        up.notes
      FROM problems prob
      LEFT JOIN user_progress up ON up.problem_id = prob.id
      WHERE prob.pattern_id = ?
      ORDER BY 
        prob.order_index ASC,
        prob.leetcode_id ASC
    `).all(pattern.id);

        res.json({
            pattern: {
                ...pattern,
                leetcode_tags: pattern.leetcode_tags ? JSON.parse(pattern.leetcode_tags) : []
            },
            problems: problems.map(p => ({
                ...p,
                tags: p.tags ? JSON.parse(p.tags) : [],
                is_solved: !!p.solved_at
            }))
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch pattern' });
    }
});

/**
 * PUT /api/patterns/:id/confidence
 * Update pattern confidence status
 */
router.put('/:id/confidence', (req, res) => {
    try {
        const { is_confident } = req.body;
        const patternId = req.params.id;

        const stmt = db.prepare(`
      UPDATE patterns 
      SET is_confident = ?,
          confident_since = CASE WHEN ? = 1 THEN CURRENT_TIMESTAMP ELSE NULL END
      WHERE id = ? OR pattern_number = ?
    `);

        const result = stmt.run(is_confident ? 1 : 0, is_confident ? 1 : 0, patternId, patternId);

        if (result.changes === 0) {
            return res.status(404).json({ error: 'Pattern not found' });
        }

        res.json({
            success: true,
            message: is_confident ? 'Pattern marked as confident' : 'Confidence removed'
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to update confidence' });
    }
});

export default router;
