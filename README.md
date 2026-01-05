# DSA Mastery

A complete DSA training system combining a progress tracker with an AI coaching layer. Track your LeetCode progress, get personalized recommendations, and learn with adaptive AI tutoring.

## Architecture

```
dsa-mastery/
├── tracker/     # Full-stack progress tracking app (Express + React + CLI)
└── coach/       # AI coaching layer (Claude Code instructions + state)
```

## How They Work Together

The **tracker** is your data layer - it stores all problems, patterns, and your progress in a SQLite database. The **coach** is your AI tutor layer - it uses Claude Code to provide adaptive teaching.

```
┌─────────────────────────────────────────────────────────┐
│                    Claude Code                          │
│   (Reads CLAUDE.md instructions from coach/)            │
├─────────────────────────────────────────────────────────┤
│                                                         │
│   coach/                      tracker/                  │
│   ┌─────────────────┐        ┌─────────────────┐       │
│   │ CLAUDE.md       │        │ SQLite Database │       │
│   │ (AI behavior)   │───────▶│ (912 problems)  │       │
│   │                 │        │                 │       │
│   │ state.json      │        │ CLI / API       │       │
│   │ (session state) │        │ (data access)   │       │
│   │                 │        │                 │       │
│   │ patterns/       │        │ React Dashboard │       │
│   │ (templates)     │        │ (visualization) │       │
│   └─────────────────┘        └─────────────────┘       │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

## Quick Start

### Step 1: Set Up the Tracker

```bash
cd tracker
npm install

# Configure LeetCode sync (optional but recommended)
cp .env.example .env
# Edit .env with your LEETCODE_USERNAME

# Start the server
npm run dev
```

Access the dashboard at http://localhost:5173

### Step 2: Use with Claude Code

1. Open the project root (`dsa-mastery/`) in Claude Code
2. Claude will automatically read `coach/CLAUDE.md` for instructions
3. Start a training session:

```
"Start session"
```

Claude will:
- Read your progress from `coach/state.json`
- Query the database in `tracker/server/data/dsa_trainer.db`
- Provide adaptive tutoring following the Socratic method
- Track your errors and streaks

### Step 3: Typical Workflow

```
You: "Start session"
Claude: [Reviews your state, gives quiz on previous topic, presents today's problem]

You: "I solved it using two pointers"
Claude: [Reviews your approach, shows optimal solution, updates progress]

You: "End session"
Claude: [Updates state.json, shows summary, previews next session]
```

## Tracker Features

### CLI Commands

```bash
cd tracker

# Check your progress
node cli/bin/dsa.js status
node cli/bin/dsa.js status --patterns

# Sync solved problems from LeetCode
node cli/bin/dsa.js sync

# Get next recommended problem
node cli/bin/dsa.js recommend

# Mark problems as solved
node cli/bin/dsa.js solve 15 18 167

# Mark patterns as mastered
node cli/bin/dsa.js confident 1 2 3

# View problems for a pattern
node cli/bin/dsa.js problems --pattern 1
```

### API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/patterns` | List all patterns with progress |
| GET | `/api/problems` | List problems with filters |
| POST | `/api/sync` | Trigger LeetCode sync |
| GET | `/api/recommend` | Get next recommendation |
| GET | `/api/stats` | Overall statistics |

### Web Dashboard

- View progress across all 15 categories
- See completion percentages per pattern
- Track confidence on mastered patterns

## Coach Features

### Teaching Methodology

The AI coach follows these principles:

1. **Socratic Method**: Asks guiding questions instead of explaining directly
2. **Warmups First**: Easy problems before Medium/Hard
3. **Multi-Solution Analysis**: Shows optimal + alternative approaches
4. **Error Tracking**: Categorizes failures for targeted practice

### Session Commands

| Command | Description |
|---------|-------------|
| `Start session` | Begin with review quiz, continue learning path |
| `Practice [pattern]` | Jump to specific pattern |
| `Show progress` | Display progress bars |
| `Weekly review` | Comprehensive assessment |
| `End session` | Save state, get summary |

### Pattern Templates

The `coach/patterns/` directory contains detailed templates for each DSA pattern with:
- When to use the pattern
- Recognition signals
- Code templates
- Common variations

## Database Schema

**Location**: `tracker/server/data/dsa_trainer.db`

| Table | Description |
|-------|-------------|
| `categories` | 15 DSA categories |
| `patterns` | 60+ patterns within categories |
| `problems` | 912 LeetCode problems mapped to patterns |
| `user_progress` | Your solved problems and performance |

## Configuration

### Environment Variables

Copy `tracker/.env.example` to `tracker/.env`:

```bash
# Required for LeetCode sync
LEETCODE_USERNAME=your_username

# Optional: For private problem data
LEETCODE_SESSION=your_session_cookie

# Server port (default: 3001)
PORT=3001
```

**Note**: Never commit `.env` files. They contain credentials.

### Getting LEETCODE_SESSION

1. Log into LeetCode in your browser
2. Open Developer Tools (F12)
3. Go to Application → Cookies
4. Copy the `LEETCODE_SESSION` cookie value

## Database Contents

The database comes pre-loaded with:
- **912 LeetCode problems** mapped to patterns
- **60+ patterns** across 15 categories
- **No user progress** - start fresh!

Categories include:
- Two Pointer, Sliding Window, Binary Search
- Arrays & Matrix, Stack, String, Linked List
- Trees, Heap, Graphs
- Backtracking, Greedy, Dynamic Programming
- Bit Manipulation, Design

## Technologies

- **Backend**: Node.js, Express, SQLite (better-sqlite3)
- **Frontend**: React, Vite, React Router
- **CLI**: Commander.js, Chalk
- **AI Integration**: Claude Code with custom CLAUDE.md

## License

MIT
