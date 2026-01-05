import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.join(__dirname, '..', '..', '..');

const REQUESTS_DIR = path.join(PROJECT_ROOT, 'ai_pipe', 'requests');
const RESPONSES_DIR = path.join(PROJECT_ROOT, 'ai_pipe', 'responses');

// Ensure directories exist
if (!fs.existsSync(REQUESTS_DIR)) fs.mkdirSync(REQUESTS_DIR, { recursive: true });
if (!fs.existsSync(RESPONSES_DIR)) fs.mkdirSync(RESPONSES_DIR, { recursive: true });

export const aiMailbox = {
    /**
     * Create a new AI request file
     * @param {Object} data - { prompt, systemMessage, metadata }
     * @returns {string} requestId
     */
    createRequest: async (data) => {
        const requestId = uuidv4();
        const filePath = path.join(REQUESTS_DIR, `${requestId}.md`);

        const content = `---
id: ${requestId}
type: ${data.metadata?.type || 'general'}
timestamp: ${new Date().toISOString()}
---

# System Context
${data.systemMessage}

# User Request
${data.prompt}
`;

        await fs.promises.writeFile(filePath, content, 'utf-8');
        return requestId;
    },

    /**
     * Check for a response file
     * @param {string} requestId
     * @returns {string|null} response content or null if not ready
     */
    getResponse: async (requestId) => {
        const filePath = path.join(RESPONSES_DIR, `${requestId}.md`);

        try {
            await fs.promises.access(filePath);
            const content = await fs.promises.readFile(filePath, 'utf-8');
            return content;
        } catch (err) {
            return null;
        }
    }
};
