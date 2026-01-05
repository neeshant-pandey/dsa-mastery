import express from 'express';
import db from '../db/database.js';

const router = express.Router();

/**
 * GET /api/stats
 * Overall progress statistics
 */
router.get('/', (req, res) => {
  try {
    // Total counts
    const totalPatterns = db.prepare('SELECT COUNT(*) as count FROM patterns').get().count;
    const totalProblems = db.prepare('SELECT COUNT(*) as count FROM problems').get().count;
    const learningProblems = db.prepare("SELECT COUNT(*) as count FROM problems WHERE problem_type = 'learning' OR problem_type IS NULL").get().count;
    const practiceProblems = db.prepare("SELECT COUNT(*) as count FROM problems WHERE problem_type = 'practice'").get().count;

    const solvedProblems = db.prepare('SELECT COUNT(*) as count FROM user_progress').get().count;
    const solvedLearning = db.prepare(`
            SELECT COUNT(*) as count 
            FROM user_progress up
            JOIN problems p ON p.id = up.problem_id
            WHERE p.problem_type = 'learning' OR p.problem_type IS NULL
        `).get().count;
    const solvedPractice = db.prepare(`
            SELECT COUNT(*) as count 
            FROM user_progress up
            JOIN problems p ON p.id = up.problem_id
            WHERE p.problem_type = 'practice'
        `).get().count;

    const confidentPatterns = db.prepare('SELECT COUNT(*) as count FROM patterns WHERE is_confident = 1').get().count;

    // Problems by difficulty
    // Problems by difficulty (Learning only)
    const byDifficulty = db.prepare(`
      SELECT 
        prob.difficulty,
        COUNT(*) as total,
        COUNT(up.id) as solved,
        SUM(CASE WHEN prob.problem_type = 'learning' OR prob.problem_type IS NULL THEN 1 ELSE 0 END) as learning_total,
        SUM(CASE WHEN (prob.problem_type = 'learning' OR prob.problem_type IS NULL) AND up.id IS NOT NULL THEN 1 ELSE 0 END) as learning_solved
      FROM problems prob
      LEFT JOIN user_progress up ON up.problem_id = prob.id
      GROUP BY prob.difficulty
    `).all();

    const difficultyStats = {
      easy: { total: 0, solved: 0 },
      medium: { total: 0, solved: 0 },
      hard: { total: 0, solved: 0 }
    };
    byDifficulty.forEach(d => {
      if (d.difficulty) {
        // Use learning stats for main display
        difficultyStats[d.difficulty.toLowerCase()] = { total: d.learning_total, solved: d.learning_solved };
      }
    });

    // Patterns by status
    const patternsByStatus = db.prepare(`
      SELECT 
        CASE 
          WHEN p.is_confident = 1 THEN 'mastered'
          WHEN COUNT(up.id) > 0 THEN 'in_progress'
          ELSE 'not_started'
        END as status,
        COUNT(DISTINCT p.id) as count
      FROM patterns p
      LEFT JOIN problems prob ON prob.pattern_id = p.id
      LEFT JOIN user_progress up ON up.problem_id = prob.id
      GROUP BY p.id
    `).all();

    const statusCounts = { mastered: 0, in_progress: 0, not_started: 0 };
    patternsByStatus.forEach(s => {
      statusCounts[s.status] = (statusCounts[s.status] || 0) + 1;
    });

    // Weakest patterns (lowest solve rate, with at least one problem)
    const weakestPatterns = db.prepare(`
      SELECT 
        p.id,
        p.pattern_number,
        p.name,
        c.name as category,
        COUNT(prob.id) as total,
        COUNT(up.id) as solved,
        CAST(COUNT(up.id) AS FLOAT) / NULLIF(COUNT(prob.id), 0) as mastery
      FROM patterns p
      JOIN categories c ON c.id = p.category_id
      LEFT JOIN problems prob ON prob.pattern_id = p.id
      LEFT JOIN user_progress up ON up.problem_id = prob.id
      WHERE p.is_confident = 0
      GROUP BY p.id
      HAVING total > 0
      ORDER BY mastery ASC, total DESC
      LIMIT 5
    `).all();

    // Recent activity
    const recentActivity = db.prepare(`
      SELECT 
        prob.leetcode_id,
        prob.title,
        prob.difficulty,
        up.solved_at,
        p.name as pattern_name
      FROM user_progress up
      JOIN problems prob ON prob.id = up.problem_id
      LEFT JOIN patterns p ON p.id = prob.pattern_id
      ORDER BY up.solved_at DESC
      LIMIT 10
    `).all();

    // Calculate overall mastery
    const overallMastery = totalProblems > 0
      ? Math.round((solvedProblems / totalProblems) * 100) / 100
      : 0;

    res.json({
      total_patterns: totalPatterns,
      total_problems: totalProblems,
      learning_problems: learningProblems,
      practice_problems: practiceProblems,
      solved_problems: solvedProblems,
      solved_learning: solvedLearning,
      solved_practice: solvedPractice,
      confident_patterns: confidentPatterns,
      overall_mastery: overallMastery,
      mastered: statusCounts.mastered,
      in_progress: statusCounts.in_progress,
      not_started: statusCounts.not_started,
      by_difficulty: difficultyStats,
      weakest_patterns: weakestPatterns.map(p => ({
        id: p.id,
        pattern_number: p.pattern_number,
        name: p.name,
        category: p.category,
        mastery: Math.round((p.mastery || 0) * 100) / 100,
        solved: p.solved,
        total: p.total
      })),
      recent_activity: recentActivity
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to get stats' });
  }
});

/**
 * GET /api/stats/patterns
 * Per-pattern breakdown
 */
router.get('/patterns', (req, res) => {
  try {
    const patterns = db.prepare(`
      SELECT 
        p.id,
        p.pattern_number,
        p.name,
        p.is_confident,
        c.name as category,
        COUNT(prob.id) as total,
        COUNT(up.id) as solved,
        SUM(CASE WHEN prob.difficulty = 'Easy' THEN 1 ELSE 0 END) as easy_total,
        SUM(CASE WHEN prob.difficulty = 'Easy' AND up.id IS NOT NULL THEN 1 ELSE 0 END) as easy_solved,
        SUM(CASE WHEN prob.difficulty = 'Medium' THEN 1 ELSE 0 END) as medium_total,
        SUM(CASE WHEN prob.difficulty = 'Medium' AND up.id IS NOT NULL THEN 1 ELSE 0 END) as medium_solved,
        SUM(CASE WHEN prob.difficulty = 'Hard' THEN 1 ELSE 0 END) as hard_total,
        SUM(CASE WHEN prob.difficulty = 'Hard' AND up.id IS NOT NULL THEN 1 ELSE 0 END) as hard_solved
      FROM patterns p
      JOIN categories c ON c.id = p.category_id
      LEFT JOIN problems prob ON prob.pattern_id = p.id
      LEFT JOIN user_progress up ON up.problem_id = prob.id
      GROUP BY p.id
      ORDER BY p.pattern_number
    `).all();

    res.json({
      patterns: patterns.map(p => ({
        id: p.id,
        pattern_number: p.pattern_number,
        name: p.name,
        category: p.category,
        is_confident: Boolean(p.is_confident),
        total: p.total,
        solved: p.solved,
        mastery: p.total > 0 ? Math.round((p.solved / p.total) * 100) : 0,
        by_difficulty: {
          easy: { total: p.easy_total, solved: p.easy_solved },
          medium: { total: p.medium_total, solved: p.medium_solved },
          hard: { total: p.hard_total, solved: p.hard_solved }
        }
      }))
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to get pattern stats' });
  }
});

/**
 * GET /api/stats/history
 * Activity history
 */
router.get('/history', (req, res) => {
  try {
    const { days = 7 } = req.query;

    const history = db.prepare(`
      SELECT 
        prob.leetcode_id,
        prob.title,
        prob.difficulty,
        up.solved_at,
        up.solved_without_hints,
        up.time_taken_minutes,
        p.name as pattern_name,
        p.pattern_number
      FROM user_progress up
      JOIN problems prob ON prob.id = up.problem_id
      LEFT JOIN patterns p ON p.id = prob.pattern_id
      WHERE up.solved_at >= datetime('now', '-' || ? || ' days')
      ORDER BY up.solved_at DESC
    `).all(days);

    res.json({ history, days: parseInt(days) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to get history' });
  }
});

export default router;
