import express from 'express';
import { aiMailbox } from '../services/ai_mailbox.js';
import { fetchProblemContent } from '../services/leetcode.js';

const router = express.Router();

// Helper to construct prompt
const constructPrompt = async (slug, userCode, type) => {
    let problemContent = '';
    try {
        const data = await fetchProblemContent(slug);
        problemContent = data?.content || 'Problem content unavailable.';
    } catch (err) {
        console.warn(`Failed to fetch content for ${slug}:`, err.message);
        problemContent = 'Could not fetch problem description.';
    }

    const systemMessage = `You are an expert DSA tutor. 
The user is solving a LeetCode problem.
Provide helpful, concise, and educational feedback.
Do not give the full solution code unless explicitly asked for a "solution".
Use Markdown formatting.`;

    let prompt = `
# Problem Context
${problemContent}

# User Code
\`\`\`
${userCode}
\`\`\`

`;

    if (type === 'critique') {
        prompt += `
# Request
Please critique the above code. Focus on:
1. Correctness (Edge cases?)
2. Time & Space Complexity (is it optimal?)
3. Code Quality (Readability, Variable Naming)
`;
    } else if (type === 'hint') {
        prompt += `
# Request
I am stuck. Please provide a progressive hint to help me move forward without giving away the answer.
`;
    }

    return { prompt, systemMessage };
};

/**
 * POST /api/ai/request
 * Create a new AI request
 */
router.post('/request', async (req, res) => {
    try {
        const { slug, userCode, type } = req.body;

        if (!slug) {
            return res.status(400).json({ error: 'Missing slug' });
        }

        const { prompt, systemMessage } = await constructPrompt(slug, userCode || '', type);

        const requestId = await aiMailbox.createRequest({
            prompt,
            systemMessage,
            metadata: { slug, type }
        });

        res.json({ requestId });
    } catch (err) {
        console.error('AI Request Error:', err);
        res.status(500).json({ error: 'Failed to create request' });
    }
});

/**
 * GET /api/ai/poll/:id
 * Check for response
 */
router.get('/poll/:id', async (req, res) => {
    try {
        const response = await aiMailbox.getResponse(req.params.id);

        if (response) {
            res.json({ status: 'completed', content: response });
        } else {
            res.json({ status: 'pending' });
        }
    } catch (err) {
        console.error('AI Poll Error:', err);
        res.status(500).json({ error: 'Failed to poll response' });
    }
});

export default router;
