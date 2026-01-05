import db from './database.js';

// Migration to add order_index column
const runMigration = () => {
    try {
        // Check if column exists
        const columns = db.prepare("PRAGMA table_info(problems)").all();
        const hasColumn = columns.some(c => c.name === 'order_index');

        if (!hasColumn) {
            console.log('Adding order_index column...');
            db.exec("ALTER TABLE problems ADD COLUMN order_index INTEGER DEFAULT 0");
            console.log('✅ Added order_index column');
        } else {
            console.log('✅ order_index column already exists');
        }
    } catch (err) {
        console.error('Migration error:', err.message);
    }
};

runMigration();
