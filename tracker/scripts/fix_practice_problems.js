
import Database from 'better-sqlite3';
import axios from 'axios';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = '/home/neesh/all_projects/dsa_trainer/server/data/dsa_trainer.db';

console.log(`Opening database at: ${dbPath}`);
const db = new Database(dbPath);

const LEETCODE_GRAPHQL_URL = 'https://leetcode.com/graphql';

async function fetchProblemDetails(frontendId) {
    const query = `
    query problemsetQuestionList($filters: QuestionListFilterInput) {
      problemsetQuestionList: questionList(
        categorySlug: ""
        limit: 1
        skip: 0
        filters: $filters
      ) {
        questions: data {
          questionFrontendId
          title
          titleSlug
          difficulty
          topicTags {
            name
            slug
          }
        }
      }
    }
  `;

    try {
        const response = await axios.post(LEETCODE_GRAPHQL_URL, {
            query,
            variables: {
                filters: { searchKeywords: String(frontendId) }
            }
        }, {
            headers: {
                'Content-Type': 'application/json',
                'Referer': 'https://leetcode.com'
            }
        });

        const questions = response.data.data.problemsetQuestionList.questions;
        // Filter to match exact ID because search might return partial matches
        const match = questions.find(q => q.questionFrontendId === String(frontendId));
        return match;
    } catch (err) {
        console.error(`Failed to fetch ${frontendId}:`, err.message);
        return null;
    }
}

async function main() {
    // Get all practice problems with generic titles
    const problems = db.prepare(`
        SELECT id, leetcode_id, title 
        FROM problems 
        WHERE problem_type = 'practice' 
        AND title LIKE 'LeetCode #%'
    `).all();

    console.log(`Found ${problems.length} problems to fix.`);

    let fixed = 0;
    let failed = 0;

    for (const p of problems) {
        process.stdout.write(`Fixing [${p.leetcode_id}]... `);

        const details = await fetchProblemDetails(p.leetcode_id);

        if (details) {
            const url = `https://leetcode.com/problems/${details.titleSlug}/`;
            const tags = JSON.stringify(details.topicTags.map(t => t.slug));

            db.prepare(`
                UPDATE problems 
                SET title = ?, slug = ?, url = ?, tags = ?, difficulty = ?
                WHERE id = ?
            `).run(
                details.title,
                details.titleSlug,
                url,
                tags,
                details.difficulty,
                p.id
            );

            console.log(`✓ ${details.title}`);
            fixed++;
        } else {
            console.log(`✗ Not found`);
            failed++;
        }

        // Rate limiting
        await new Promise(r => setTimeout(r, 500));
    }

    console.log(`\nComplete! Fixed: ${fixed}, Failed: ${failed}`);
}

main();
