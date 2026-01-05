import axios from 'axios';
import db from '../db/database.js';

const LEETCODE_GRAPHQL_URL = 'https://leetcode.com/graphql';

/**
 * Create axios instance with LeetCode session cookie
 */
function createClient() {
    const session = process.env.LEETCODE_SESSION;
    const csrftoken = 'dummy'; // LeetCode accepts any csrf token if session is valid

    return axios.create({
        baseURL: LEETCODE_GRAPHQL_URL,
        headers: {
            'Content-Type': 'application/json',
            'Cookie': session ? `LEETCODE_SESSION=${session}; csrftoken=${csrftoken}` : '',
            'x-csrftoken': csrftoken,
            'Referer': 'https://leetcode.com',
        },
    });
}

/**
 * Fetch user profile and solved counts
 */
export async function fetchUserProfile(username = process.env.LEETCODE_USERNAME) {
    const client = createClient();

    const query = `
    query getUserProfile($username: String!) {
      matchedUser(username: $username) {
        username
        submitStats: submitStatsGlobal {
          acSubmissionNum {
            difficulty
            count
          }
        }
      }
    }
  `;

    const response = await client.post('', {
        query,
        variables: { username }
    });

    return response.data.data.matchedUser;
}

/**
 * Fetch recent accepted submissions
 */
export async function fetchRecentSubmissions(username = process.env.LEETCODE_USERNAME, limit = 50) {
    const client = createClient();

    const query = `
    query getRecentSubmissions($username: String!, $limit: Int!) {
      recentAcSubmissionList(username: $username, limit: $limit) {
        id
        title
        titleSlug
        timestamp
      }
    }
  `;

    const response = await client.post('', {
        query,
        variables: { username, limit }
    });

    return response.data.data.recentAcSubmissionList || [];
}

/**
 * Fetch all solved problems (requires session cookie)
 */
export async function fetchAllSolvedProblems() {
    const client = createClient();
    const allProblems = [];
    let skip = 0;
    const limit = 100;
    let hasMore = true;

    while (hasMore) {
        const query = `
      query problemsetQuestionList($categorySlug: String, $limit: Int, $skip: Int, $filters: QuestionListFilterInput) {
        problemsetQuestionList: questionList(
          categorySlug: $categorySlug
          limit: $limit
          skip: $skip
          filters: $filters
        ) {
          total: totalNum
          questions: data {
            questionId
            questionFrontendId
            title
            titleSlug
            difficulty
            topicTags {
              name
              slug
            }
            status
          }
        }
      }
    `;

        const response = await client.post('', {
            query,
            variables: {
                categorySlug: '',
                limit,
                skip,
                filters: { status: 'AC' } // Only accepted
            }
        });

        const result = response.data.data.problemsetQuestionList;
        if (!result || !result.questions || result.questions.length === 0) {
            hasMore = false;
        } else {
            allProblems.push(...result.questions);
            skip += limit;

            // Progress log
            console.log(`Fetched ${allProblems.length} / ${result.total} problems`);

            if (allProblems.length >= result.total) {
                hasMore = false;
            }
        }
    }

    return allProblems;
}

/**
 * Sync problems from LeetCode to database
 */
export async function syncFromLeetCode(recentOnly = false) {
    const username = process.env.LEETCODE_USERNAME;

    if (!username) {
        throw new Error('LEETCODE_USERNAME not set in .env');
    }

    console.log(`🔄 Syncing from LeetCode for user: ${username}`);

    let problems = [];
    let added = 0;
    let updated = 0;

    try {
        if (recentOnly) {
            // Fetch recent submissions only
            const submissions = await fetchRecentSubmissions(username, 50);
            problems = submissions.map(s => ({
                questionFrontendId: null, // Will need to look up
                title: s.title,
                titleSlug: s.titleSlug,
                difficulty: null,
                topicTags: [],
                status: 'ac'
            }));
        } else {
            // Try to fetch all solved problems (requires session)
            if (process.env.LEETCODE_SESSION) {
                problems = await fetchAllSolvedProblems();
            } else {
                // Fallback to recent submissions
                console.log('⚠️  No LEETCODE_SESSION set, fetching recent submissions only');
                const submissions = await fetchRecentSubmissions(username, 100);
                problems = submissions.map(s => ({
                    questionFrontendId: null,
                    title: s.title,
                    titleSlug: s.titleSlug,
                    difficulty: null,
                    topicTags: [],
                    status: 'ac'
                }));
            }
        }

        console.log(`📥 Fetched ${problems.length} solved problems`);

        // Prepare statements
        const getProblem = db.prepare('SELECT id FROM problems WHERE slug = ? OR leetcode_id = ?');
        const insertProblem = db.prepare(`
      INSERT INTO problems (leetcode_id, title, slug, difficulty, tags, url)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
        const updateProblem = db.prepare(`
      UPDATE problems SET difficulty = ?, tags = ? WHERE id = ?
    `);
        const insertProgress = db.prepare(`
      INSERT OR IGNORE INTO user_progress (problem_id) VALUES (?)
    `);

        for (const p of problems) {
            const leetcodeId = parseInt(p.questionFrontendId) || null;
            const slug = p.titleSlug;
            const title = p.title;
            const difficulty = p.difficulty;
            const tags = p.topicTags ? JSON.stringify(p.topicTags.map(t => t.slug || t.name)) : null;
            const url = `https://leetcode.com/problems/${slug}/`;

            // Check if problem exists
            let problem = getProblem.get(slug, leetcodeId);
            let problemId;

            if (problem) {
                problemId = problem.id;
                // Update difficulty and tags if we have them
                if (difficulty || tags) {
                    updateProblem.run(difficulty, tags, problemId);
                    updated++;
                }
            } else if (leetcodeId) {
                // Insert new problem
                try {
                    const result = insertProblem.run(leetcodeId, title, slug, difficulty, tags, url);
                    problemId = result.lastInsertRowid;
                    added++;
                } catch (err) {
                    if (!err.message.includes('UNIQUE constraint')) {
                        console.error(`Error inserting ${title}: ${err.message}`);
                    }
                    continue;
                }
            } else {
                // Skip problems without leetcode_id
                continue;
            }

            // Mark as solved
            if (problemId) {
                insertProgress.run(problemId);
            }
        }

        console.log(`✅ Sync complete: ${added} added, ${updated} updated`);

        return { added, updated, total: problems.length };
    } catch (err) {
        console.error('Sync error:', err.message);
        throw err;
    }
}
/**
 * Fetch problem content via GraphQL
 */
export async function fetchProblemContent(titleSlug) {
    const client = createClient();
    const query = `
    query getQuestionContent($titleSlug: String!) {
      question(titleSlug: $titleSlug) {
        content
        mysqlSchemas
      }
    }
  `;

    try {
        const response = await client.post('', {
            query,
            variables: { titleSlug }
        });
        return response.data.data.question;
    } catch (err) {
        console.error(`Error fetching content for ${titleSlug}:`, err.message);
        throw err;
    }
}
