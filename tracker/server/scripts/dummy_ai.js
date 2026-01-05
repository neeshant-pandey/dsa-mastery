import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const REQUESTS_DIR = path.join(__dirname, '../../ai_pipe/requests');
const RESPONSES_DIR = path.join(__dirname, '../../ai_pipe/responses');

if (!fs.existsSync(RESPONSES_DIR)) {
    fs.mkdirSync(RESPONSES_DIR, { recursive: true });
}

console.log('🤖 Dummy AI Bot is watching:', REQUESTS_DIR);

function processFile(filename) {
    if (!filename.endsWith('.md')) return;

    const requestPath = path.join(REQUESTS_DIR, filename);
    const responsePath = path.join(RESPONSES_DIR, filename);

    if (fs.existsSync(responsePath)) return; // Already answered

    console.log(`Processing request: ${filename}`);

    try {
        const content = fs.readFileSync(requestPath, 'utf-8');
        const id = filename.replace('.md', '');

        // Simulating "thinking" time
        setTimeout(() => {
            const response = `
# AI Response

I see you're working on this problem! 
Here is a hint based on your request.

**Hint:**
Have you considered using a **Two Pointer** approach? 
Since the array is sorted, you can start from both ends and move towards the center.

*(This is a simulated response from the Dummy AI Bot)*
`;
            fs.writeFileSync(responsePath, response);
            console.log(`✅ Analyzed and responded to ${id}`);
        }, 2000);

    } catch (err) {
        console.error('Error processing file:', err);
    }
}

// Process existing files first
fs.readdirSync(REQUESTS_DIR).forEach(processFile);

// Watch for new files
fs.watch(REQUESTS_DIR, (eventType, filename) => {
    if (eventType === 'rename' && filename) {
        // Wait a brief moment to ensure write is complete
        setTimeout(() => processFile(filename), 100);
    }
});
