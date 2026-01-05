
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
        const match = questions.find(q => q.questionFrontendId === String(frontendId));
        return match;
    } catch (err) {
        console.error(`Failed to fetch ${frontendId}:`, err.message);
        return null;
    }
}

async function main() {
    // Get all problems with Unknown/NULL difficulty
    const problems = db.prepare(`
        SELECT id, leetcode_id, title 
        FROM problems 
        WHERE difficulty IS NULL OR difficulty = 'Unknown'
    `).all();

    console.log(`Found ${problems.length} problems with unknown difficulty.`);

    let fixed = 0;
    let failed = 0;

    for (const p of problems) {
        process.stdout.write(`Fixing [${p.leetcode_id}] ${p.title.substring(0, 20)}... `);

        const details = await fetchProblemDetails(p.leetcode_id);

        if (details) {
            const url = `https://leetcode.com/problems/${details.titleSlug}/`;
            // Only update difficulty if it's missing, but might as well update others to be safe
            db.prepare(`
                UPDATE problems 
                SET difficulty = ?, title = ?, slug = ?, url = ?
                WHERE id = ?
            `).run(
                details.difficulty,
                details.title,
                details.titleSlug,
                url,
                p.id
            );

            console.log(`✓ ${details.difficulty}`);
            fixed++;
        } else {
            console.log(`✗ Not found`);
            failed++;
        }

        await new Promise(r => setTimeout(r, 500));
    }

    console.log(`\nComplete! Fixed: ${fixed}, Failed: ${failed}`);
}

main();
