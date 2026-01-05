import express from 'express';
import db from '../db/database.js';

const router = express.Router();

/**
 * GET /api/recommend
 * Get next problem recommendation based on scoring algorithm
 */
router.get('/', (req, res) => {
    try {
        const { pattern_id, difficulty } = req.query;

        // Get pattern scores
        const patternScores = db.prepare(`
      SELECT 
        p.id,
        p.pattern_number,
        p.name,
        p.is_confident,
        c.name as category_name,
        COUNT(DISTINCT prob.id) as total_problems,
        COUNT(DISTINCT up.id) as solved_problems,
        SUM(CASE WHEN prob.difficulty = 'Easy' AND up.id IS NULL THEN 1 ELSE 0 END) as unsolved_easy,
        SUM(CASE WHEN prob.difficulty = 'Medium' AND up.id IS NULL THEN 1 ELSE 0 END) as unsolved_medium,
        SUM(CASE WHEN prob.difficulty = 'Hard' AND up.id IS NULL THEN 1 ELSE 0 END) as unsolved_hard,
        MAX(up.solved_at) as last_solved
      FROM patterns p
      JOIN categories c ON c.id = p.category_id
      LEFT JOIN problems prob ON prob.pattern_id = p.id
      LEFT JOIN user_progress up ON up.problem_id = prob.id
      ${pattern_id ? 'WHERE p.id = ? OR p.pattern_number = ?' : ''}
      GROUP BY p.id
      HAVING total_problems > 0
    `).all(...(pattern_id ? [pattern_id, pattern_id] : []));

        if (patternScores.length === 0) {
            return res.json({
                problem: null,
                reason: 'No patterns with problems found'
            });
        }

        // Calculate scores for each pattern
        const now = Date.now();
        const scoredPatterns = patternScores.map(p => {
            // Base score: prioritize unsolved problems
            let score = (p.unsolved_easy * 1) + (p.unsolved_medium * 2) + (p.unsolved_hard * 3);

            // Time decay: increase score for patterns not practiced recently
            if (p.last_solved) {
                const daysSinceLastSolved = (now - new Date(p.last_solved).getTime()) / (1000 * 60 * 60 * 24);
                score += daysSinceLastSolved * 0.1;
            } else {
                // Never practiced = high priority
                score += 5;
            }

            // Confidence penalty: lower priority for confident patterns
            if (p.is_confident) {
                score -= 10;
            }

            // Bonus for patterns with more problems to practice
            if (p.solved_problems === 0) {
                score += 3; // Not started patterns get a boost
            }

            return { ...p, score };
        });

        // Sort by score (highest first)
        scoredPatterns.sort((a, b) => b.score - a.score);
        const selectedPattern = scoredPatterns[0];

        // Build problem query
        let problemQuery = `
      SELECT 
        prob.*,
        p.name as pattern_name,
        p.pattern_number,
        c.name as category_name
      FROM problems prob
      JOIN patterns p ON p.id = prob.pattern_id
      JOIN categories c ON c.id = p.category_id
      LEFT JOIN user_progress up ON up.problem_id = prob.id
      WHERE prob.pattern_id = ? AND up.id IS NULL
    `;
        const params = [selectedPattern.id];

        if (difficulty) {
            problemQuery += ' AND prob.difficulty = ?';
            params.push(difficulty);
        }

        // Order: Easy first (if none solved), then by is_from_md (curated), then random
        problemQuery += `
      ORDER BY 
        CASE 
          WHEN ? = 0 AND prob.difficulty = 'Easy' THEN 0
          WHEN prob.difficulty = 'Easy' THEN 2
          WHEN prob.difficulty = 'Medium' THEN 1
          ELSE 3
        END,
        prob.is_from_md DESC,
        RANDOM()
      LIMIT 5
    `;
        params.push(selectedPattern.solved_problems);

        const problems = db.prepare(problemQuery).all(...params);

        if (problems.length === 0) {
            return res.json({
                problem: null,
                pattern: {
                    id: selectedPattern.id,
                    name: selectedPattern.name,
                    category: selectedPattern.category_name
                },
                reason: 'All problems solved in this pattern!'
            });
        }

        const problem = problems[0];
        const alternatives = problems.slice(1);

        // Generate reason
        let reason = '';
        if (selectedPattern.solved_problems === 0) {
            reason = `Start learning "${selectedPattern.name}" pattern with this problem.`;
        } else {
            const remaining = selectedPattern.unsolved_medium + selectedPattern.unsolved_hard;
            reason = `You need ${remaining} more problems in "${selectedPattern.name}" to build confidence.`;
        }

        res.json({
            problem: {
                leetcode_id: problem.leetcode_id,
                title: problem.title,
                difficulty: problem.difficulty,
                url: problem.url,
                tags: problem.tags ? JSON.parse(problem.tags) : [],
                is_from_md: Boolean(problem.is_from_md),
                pattern: {
                    id: problem.pattern_id,
                    pattern_number: problem.pattern_number,
                    name: problem.pattern_name,
                    category: problem.category_name
                }
            },
            reason,
            alternatives: alternatives.map(p => ({
                leetcode_id: p.leetcode_id,
                title: p.title,
                difficulty: p.difficulty,
                url: p.url
            })),
            your_progress: {
                pattern_solved: selectedPattern.solved_problems,
                pattern_total: selectedPattern.total_problems,
                is_confident: Boolean(selectedPattern.is_confident)
            }
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to get recommendation' });
    }
});

/**
 * GET /api/recommend/pattern/:id
 * Get recommendation for a specific pattern
 */
router.get('/pattern/:id', (req, res) => {
    req.query.pattern_id = req.params.id;
    res.redirect(307, `/api/recommend?pattern_id=${req.params.id}`);
});

export default router;
