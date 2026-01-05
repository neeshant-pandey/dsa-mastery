import db from './database.js';

// Migration to add problem_type column
const runMigration = () => {
    try {
        // Check if column exists
        const columns = db.prepare("PRAGMA table_info(problems)").all();
        const hasColumn = columns.some(c => c.name === 'problem_type');

        if (!hasColumn) {
            console.log('Adding problem_type column...');
            db.exec("ALTER TABLE problems ADD COLUMN problem_type TEXT DEFAULT 'learning'");
            console.log('✅ Added problem_type column');
        } else {
            console.log('✅ problem_type column already exists');
        }
    } catch (err) {
        console.error('Migration error:', err.message);
    }
};

runMigration();
