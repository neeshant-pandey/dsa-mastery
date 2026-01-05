import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import db from './database.js';

dotenv.config({ path: path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..', '.env') });

const MASTERING_DSA_PATH = process.env.MASTERING_DSA_PATH || '/home/neesh/all_projects/mastering_dsa';

/**
 * Sync order from markdown files to database
 */
async function syncOrder() {
    console.log('🔄 Starting order sync...');

    // Prepare update statement
    const updateOrder = db.prepare(
        'UPDATE problems SET order_index = ? WHERE leetcode_id = ?'
    );

    let updates = 0;

    // Helper to process files recursively or just hardcoded path structure
    // Reusing logic from seed.js for traversing
    const categoryFolders = fs.readdirSync(MASTERING_DSA_PATH)
        .filter(f => f.match(/^\d+_.*_patterns$/));

    for (const categoryFolder of categoryFolders) {
        const categoryPath = path.join(MASTERING_DSA_PATH, categoryFolder);
        const patternFolders = fs.readdirSync(categoryPath)
            .filter(f => {
                const fullPath = path.join(categoryPath, f);
                return fs.statSync(fullPath).isDirectory() && f.match(/^\d+_/);
            });

        for (const patternFolder of patternFolders) {
            const problemsFile = path.join(categoryPath, patternFolder, 'PROBLEMS.md');
            if (!fs.existsSync(problemsFile)) continue;

            const content = fs.readFileSync(problemsFile, 'utf-8');
            const lines = content.split('\n');
            let orderIndex = 0;

            for (const line of lines) {
                // Match: | # | 123. Problem Title | ...
                const rowMatch = line.match(/^\|\s*\d+\s*\|\s*(\d+)\.\s*(.+?)\s*\|\s*(✅|⬜)\s*\|?$/);
                if (rowMatch) {
                    const leetcodeId = parseInt(rowMatch[1]);

                    try {
                        updateOrder.run(orderIndex, leetcodeId);
                        updates++;
                    } catch (err) {
                        console.error(`Failed to update ${leetcodeId}: ${err.message}`);
                    }
                    orderIndex++;
                }
            }
        }
    }

    console.log(`✅ Synced order for ${updates} problems`);
}

syncOrder();
