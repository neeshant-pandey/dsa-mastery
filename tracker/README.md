# DSA Trainer

A personal DSA training system that syncs with LeetCode, tracks pattern mastery, and provides AI-assisted problem recommendations.

## Features

- 📊 **Progress Tracking**: Track your progress across 60+ DSA patterns
- 🔄 **LeetCode Sync**: Automatically sync your solved problems from LeetCode
- 🎯 **Smart Recommendations**: Get personalized problem recommendations based on your progress
- 💪 **Confidence Tracking**: Mark patterns as mastered when you're confident
- 🤖 **AI-Friendly**: JSON outputs for seamless AI assistant integration
- 🌐 **Beautiful Dashboard**: React-based UI with dark theme

## Quick Start

### 1. Install Dependencies

```bash
cd /home/neesh/all_projects/dsa_trainer
npm install
```

### 2. Configure LeetCode

Copy the example env file and add your LeetCode credentials:

```bash
cp .env.example .env
# Edit .env with your LEETCODE_USERNAME and optionally LEETCODE_SESSION
```

To get your `LEETCODE_SESSION`:
1. Log into LeetCode in your browser
2. Open Developer Tools (F12) → Application → Cookies
3. Find the `LEETCODE_SESSION` cookie and copy its value

### 3. Seed the Database

Import patterns from your mastering_dsa folder:

```bash
npm run seed
```

### 4. Start the Server

```bash
npm run dev
```

This starts:
- Backend API on http://localhost:3001
- Frontend on http://localhost:5173

## CLI Usage

The CLI can be used directly or via AI assistants:

```bash
# Sync with LeetCode
node cli/bin/dsa.js sync

# Check status
node cli/bin/dsa.js status
node cli/bin/dsa.js status --patterns

# Get recommendation
node cli/bin/dsa.js recommend
node cli/bin/dsa.js recommend --pattern 5

# View pattern details
node cli/bin/dsa.js pattern 1

# Mark problems as solved
node cli/bin/dsa.js solve 15 18 167
node cli/bin/dsa.js solve 15 --time 20 --hints

# Mark patterns as confident
node cli/bin/dsa.js confident 1 2 3
node cli/bin/dsa.js unconfident 1

# List problems
node cli/bin/dsa.js problems --pattern 1
node cli/bin/dsa.js problems --unsolved

# Map problem to pattern
node cli/bin/dsa.js map-problem 739 --pattern 65

# View history
node cli/bin/dsa.js history --days 7
```

### JSON Output

All commands support `--json` flag for machine-readable output:

```bash
node cli/bin/dsa.js status --json
node cli/bin/dsa.js recommend --json
```

## AI Integration

This system is designed as a **data layer for AI-assisted DSA training**:

- **App provides**: Progress tracking, LeetCode sync, recommendations (rule-based)
- **AI provides**: Intelligent judging, pattern classification, confidence assessment

### Workflow Files

AI assistants can use the workflow files in `.agent/workflows/`:

- `dsa-training.md` - Run a complete training session
- `assess-confidence.md` - Assess if user is ready to be marked confident
- `map-problem.md` - Map a solved problem to its pattern

## Project Structure

```
dsa_trainer/
├── server/           # Express API
│   └── src/
│       ├── db/       # SQLite database
│       ├── routes/   # API endpoints
│       └── services/ # LeetCode sync
├── client/           # React dashboard
│   └── src/
│       ├── components/
│       └── pages/
├── cli/              # CLI tool
│   └── src/commands/
└── .agent/workflows/ # AI workflow files
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/patterns` | List all patterns with progress |
| GET | `/api/patterns/:id` | Get pattern details |
| PUT | `/api/patterns/:id/confidence` | Update confidence |
| GET | `/api/problems` | List problems (with filters) |
| POST | `/api/problems/:id/solve` | Mark as solved |
| PUT | `/api/problems/:id/pattern` | Assign to pattern |
| POST | `/api/sync` | Trigger LeetCode sync |
| GET | `/api/recommend` | Get next recommendation |
| GET | `/api/stats` | Overall statistics |

## Technologies

- **Backend**: Node.js, Express, SQLite (better-sqlite3)
- **Frontend**: React, Vite, React Router
- **CLI**: Commander.js, Chalk, Ora
- **Sync**: Axios, LeetCode GraphQL API
