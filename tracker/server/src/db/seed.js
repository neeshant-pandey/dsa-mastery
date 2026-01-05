import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import db from './database.js';

dotenv.config({ path: path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..', '.env') });

const MASTERING_DSA_PATH = process.env.MASTERING_DSA_PATH || '/home/neesh/all_projects/mastering_dsa';

// Category mapping from folder names
const CATEGORY_MAP = {
    '01_two_pointer_patterns': { name: 'Two Pointer', order: 1 },
    '02_sliding_window_patterns': { name: 'Sliding Window', order: 2 },
    '03_tree_traversal_patterns': { name: 'Tree Traversal', order: 3 },
    '04_graph_traversal_patterns': { name: 'Graph Traversal', order: 4 },
    '05_dynamic_programming_patterns': { name: 'Dynamic Programming', order: 5 },
    '06_heap_patterns': { name: 'Heap', order: 6 },
    '07_backtracking_patterns': { name: 'Backtracking', order: 7 },
    '08_greedy_patterns': { name: 'Greedy', order: 8 },
    '09_binary_search_patterns': { name: 'Binary Search', order: 9 },
    '10_stack_patterns': { name: 'Stack', order: 10 },
    '11_bit_manipulation_patterns': { name: 'Bit Manipulation', order: 11 },
    '12_linked_list_patterns': { name: 'Linked List', order: 12 },
    '13_array_matrix_patterns': { name: 'Array & Matrix', order: 13 },
    '14_string_patterns': { name: 'String', order: 14 },
    '15_design_patterns': { name: 'Design', order: 15 },
};

// LeetCode tags mapping for patterns
const LEETCODE_TAGS_MAP = {
    'Converging': ['two-pointers', 'array'],
    'Fast and Slow': ['two-pointers', 'linked-list'],
    'Fixed Separation': ['two-pointers', 'array'],
    'In-Place Array Modification': ['two-pointers', 'array'],
    'String Comparison': ['two-pointers', 'string'],
    'Expanding from Center': ['two-pointers', 'string', 'palindrome'],
    'String Reversal': ['two-pointers', 'string'],
    'Fixed Size': ['sliding-window', 'array'],
    'Variable Size': ['sliding-window', 'array', 'hash-table'],
    'Monotonic Queue': ['sliding-window', 'queue', 'monotonic'],
    'Character Frequency': ['sliding-window', 'hash-table', 'string'],
    'Level Order': ['tree', 'breadth-first-search'],
    'Preorder': ['tree', 'depth-first-search'],
    'Inorder': ['tree', 'depth-first-search'],
    'Postorder': ['tree', 'depth-first-search'],
    'LCA': ['tree', 'depth-first-search'],
    'Serialization': ['tree', 'design'],
    'DFS': ['graph', 'depth-first-search'],
    'BFS': ['graph', 'breadth-first-search'],
    'Topological Sort': ['graph', 'topological-sort'],
    'Dijkstra': ['graph', 'shortest-path'],
    'Union Find': ['graph', 'union-find'],
    'Fibonacci': ['dynamic-programming', 'math'],
    'Kadane': ['dynamic-programming', 'array'],
    'Knapsack': ['dynamic-programming', 'array'],
    'Subset Sum': ['dynamic-programming', 'array'],
    'LCS': ['dynamic-programming', 'string'],
    'Edit Distance': ['dynamic-programming', 'string'],
    'Grid': ['dynamic-programming', 'matrix'],
    'Top K': ['heap', 'sorting'],
    'Two Heaps': ['heap', 'design'],
    'K-Way Merge': ['heap', 'sorting'],
    'Subsets': ['backtracking', 'array'],
    'Permutations': ['backtracking', 'array'],
    'Combination': ['backtracking', 'array'],
    'Binary Search': ['binary-search', 'array'],
    'Monotonic Stack': ['stack', 'monotonic'],
};

/**
 * Parse a PROBLEMS.md file and extract problems
 */
function parseProblemsFile(filePath) {
    const content = fs.readFileSync(filePath, 'utf-8');
    const lines = content.split('\n');
    const problems = [];

    // Extract pattern name from first line (# Pattern X: Name)
    const titleMatch = lines[0]?.match(/^#\s*Pattern\s+(\d+):\s*(.+?)(?:\s*:\s*video)?$/i);
    const patternNumber = titleMatch ? parseInt(titleMatch[1]) : null;
    const patternName = titleMatch ? titleMatch[2].trim() : null;

    // Parse table rows
    for (const line of lines) {
        // Match: | # | 123. Problem Title | ⬜ | or | ✅ |
        const rowMatch = line.match(/^\|\s*\d+\s*\|\s*(\d+)\.\s*(.+?)\s*\|\s*(✅|⬜)\s*\|?$/);
        if (rowMatch) {
            const leetcodeId = parseInt(rowMatch[1]);
            const title = rowMatch[2].trim();
            const solved = rowMatch[3] === '✅';

            // Generate slug from title
            const slug = title.toLowerCase()
                .replace(/[^a-z0-9\s-]/g, '')
                .replace(/\s+/g, '-');

            problems.push({
                leetcode_id: leetcodeId,
                title,
                slug,
                url: `https://leetcode.com/problems/${slug}/`,
                solved_in_md: solved,
                order_index: problems.length, // 0-based index based on position in file
            });
        }
    }

    return { patternNumber, patternName, problems };
}

/**
 * Seed the database from mastering_dsa folder
 */
async function seed() {
    console.log('🌱 Starting database seed...');
    console.log(`📂 Reading from: ${MASTERING_DSA_PATH}`);

    // Clear existing data
    db.exec(`
    DELETE FROM user_progress;
    DELETE FROM problems;
    DELETE FROM patterns;
    DELETE FROM categories;
  `);

    // Insert categories
    const insertCategory = db.prepare(
        'INSERT INTO categories (name, order_num) VALUES (?, ?)'
    );

    const insertPattern = db.prepare(
        'INSERT INTO patterns (category_id, name, pattern_number, leetcode_tags) VALUES (?, ?, ?, ?)'
    );

    const insertProblem = db.prepare(
        'INSERT INTO problems (leetcode_id, title, slug, url, pattern_id, is_from_md, order_index) VALUES (?, ?, ?, ?, ?, 1, ?)'
    );

    const categoryIds = {};
    let patternsAdded = 0;
    let problemsAdded = 0;

    // Process each category folder
    const categoryFolders = fs.readdirSync(MASTERING_DSA_PATH)
        .filter(f => f.match(/^\d+_.*_patterns$/))
        .sort();

    for (const categoryFolder of categoryFolders) {
        const categoryInfo = CATEGORY_MAP[categoryFolder];
        if (!categoryInfo) {
            console.log(`⚠️  Unknown category folder: ${categoryFolder}`);
            continue;
        }

        // Insert category
        const result = insertCategory.run(categoryInfo.name, categoryInfo.order);
        categoryIds[categoryFolder] = result.lastInsertRowid;
        console.log(`📁 Added category: ${categoryInfo.name}`);

        // Process pattern folders within category
        const categoryPath = path.join(MASTERING_DSA_PATH, categoryFolder);
        const patternFolders = fs.readdirSync(categoryPath)
            .filter(f => {
                const fullPath = path.join(categoryPath, f);
                return fs.statSync(fullPath).isDirectory() && f.match(/^\d+_/);
            })
            .sort();

        for (const patternFolder of patternFolders) {
            const problemsFile = path.join(categoryPath, patternFolder, 'PROBLEMS.md');

            if (!fs.existsSync(problemsFile)) {
                console.log(`⚠️  No PROBLEMS.md in: ${patternFolder}`);
                continue;
            }

            const { patternNumber, patternName, problems } = parseProblemsFile(problemsFile);

            if (!patternNumber || !patternName) {
                console.log(`⚠️  Could not parse pattern info from: ${patternFolder}`);
                continue;
            }

            // Find matching leetcode tags
            let tags = [];
            for (const [key, value] of Object.entries(LEETCODE_TAGS_MAP)) {
                if (patternName.toLowerCase().includes(key.toLowerCase())) {
                    tags = value;
                    break;
                }
            }

            // Insert pattern
            const patternResult = insertPattern.run(
                categoryIds[categoryFolder],
                patternName,
                patternNumber,
                JSON.stringify(tags)
            );
            const patternId = patternResult.lastInsertRowid;
            patternsAdded++;

            // Insert problems
            for (const problem of problems) {
                try {
                    insertProblem.run(
                        problem.leetcode_id,
                        problem.title,
                        problem.slug,
                        problem.url,
                        patternId,
                        problem.order_index
                    );
                    problemsAdded++;
                } catch (err) {
                    // Skip duplicates
                    if (!err.message.includes('UNIQUE constraint')) {
                        console.error(`⚠️  Error inserting problem ${problem.leetcode_id}: ${err.message}`);
                    }
                }
            }

            console.log(`  ✅ Pattern ${patternNumber}: ${patternName} (${problems.length} problems)`);
        }
    }

    console.log('\n📊 Seed Summary:');
    console.log(`   Categories: ${Object.keys(categoryIds).length}`);
    console.log(`   Patterns: ${patternsAdded}`);
    console.log(`   Problems: ${problemsAdded}`);
    console.log('\n✨ Seed complete!');
}

seed().catch(console.error);
