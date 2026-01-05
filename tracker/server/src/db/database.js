import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, '..', '..', 'data', 'dsa_trainer.db');
const db = new Database(dbPath);

// Enable foreign keys
db.pragma('foreign_keys = ON');

// Initialize schema if tables don't exist
const initSchema = () => {
  db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      order_num INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS patterns (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      pattern_number INTEGER UNIQUE NOT NULL,
      description TEXT,
      leetcode_tags TEXT,
      is_confident BOOLEAN DEFAULT 0,
      confident_since DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (category_id) REFERENCES categories(id)
    );

    CREATE TABLE IF NOT EXISTS problems (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      leetcode_id INTEGER UNIQUE NOT NULL,
      title TEXT NOT NULL,
      slug TEXT NOT NULL,
      difficulty TEXT CHECK(difficulty IN ('Easy', 'Medium', 'Hard')),
      tags TEXT,
      url TEXT,
      pattern_id INTEGER,
      is_from_md BOOLEAN DEFAULT 0,
      problem_type TEXT DEFAULT 'learning' CHECK(problem_type IN ('learning', 'practice')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (pattern_id) REFERENCES patterns(id)
    );

    CREATE TABLE IF NOT EXISTS user_progress (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      problem_id INTEGER NOT NULL,
      solved_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      solved_without_hints BOOLEAN DEFAULT 1,
      time_taken_minutes INTEGER,
      notes TEXT,
      FOREIGN KEY (problem_id) REFERENCES problems(id),
      UNIQUE(problem_id)
    );

    CREATE TABLE IF NOT EXISTS sync_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      synced_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      problems_added INTEGER DEFAULT 0,
      problems_updated INTEGER DEFAULT 0
    );

    CREATE INDEX IF NOT EXISTS idx_problems_pattern ON problems(pattern_id);
    CREATE INDEX IF NOT EXISTS idx_problems_leetcode_id ON problems(leetcode_id);
    CREATE INDEX IF NOT EXISTS idx_patterns_category ON patterns(category_id);
    CREATE INDEX IF NOT EXISTS idx_user_progress_problem ON user_progress(problem_id);
  `);
};

initSchema();

export default db;
