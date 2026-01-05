#!/usr/bin/env node

import { Command } from 'commander';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load env from root
dotenv.config({ path: path.join(__dirname, '..', '..', '.env') });

// Import commands
import { syncCommand } from '../src/commands/sync.js';
import { statusCommand } from '../src/commands/status.js';
import { recommendCommand } from '../src/commands/recommend.js';
import { patternCommand } from '../src/commands/pattern.js';
import { problemsCommand, solveCommand, mapProblemCommand } from '../src/commands/problems.js';
import { confidentCommand } from '../src/commands/confident.js';

const program = new Command();

program
    .name('dsa')
    .description('DSA Trainer CLI - Track your LeetCode progress and pattern mastery')
    .version('1.0.0');

// Sync command
program
    .command('sync')
    .description('Sync solved problems from LeetCode')
    .option('--recent', 'Only sync recent submissions')
    .option('--json', 'Output as JSON')
    .action(syncCommand);

// Status command  
program
    .command('status')
    .description('Show overall progress summary')
    .option('--patterns', 'Show per-pattern breakdown')
    .option('--json', 'Output as JSON')
    .action(statusCommand);

// Recommend command
program
    .command('recommend')
    .description('Get next problem recommendation')
    .option('--pattern <id>', 'Get recommendation for specific pattern')
    .option('--hard', 'Only recommend hard problems')
    .option('--json', 'Output as JSON')
    .action(recommendCommand);

// Pattern command
program
    .command('pattern <id>')
    .description('Show pattern details')
    .option('--json', 'Output as JSON')
    .option('--include-problems', 'Include problem list')
    .action(patternCommand);

// Problems command
program
    .command('problems')
    .description('List problems')
    .option('--pattern <id>', 'Filter by pattern')
    .option('--unsolved', 'Show only unsolved')
    .option('--unmapped', 'Show problems without pattern')
    .option('--json', 'Output as JSON')
    .action(problemsCommand);

// Solve command
program
    .command('solve <ids...>')
    .description('Mark problem(s) as solved')
    .option('--time <minutes>', 'Time taken in minutes')
    .option('--hints', 'Used hints')
    .option('--no-hints', 'Solved without hints')
    .option('--notes <notes>', 'Add notes')
    .action(solveCommand);

// Map problem to pattern
program
    .command('map-problem <problemId>')
    .description('Assign a problem to a pattern')
    .requiredOption('--pattern <patternId>', 'Pattern ID or number')
    .action(mapProblemCommand);

// Add practice problem command
program
    .command('add-practice <leetcodeId>')
    .description('Add a verified practice problem to a pattern')
    .requiredOption('--pattern <patternId>', 'Pattern ID or number')
    .option('--difficulty <diff>', 'Difficulty (Easy/Medium/Hard)')
    .action(async (leetcodeId, options) => {
        const chalk = (await import('chalk')).default;
        const { api } = await import('../src/utils/api.js');
        try {
            const response = await api.post('/problems/practice', {
                leetcode_id: parseInt(leetcodeId),
                pattern_id: options.pattern,
                difficulty: options.difficulty
            });
            console.log(chalk.green(`\n✓ Added practice problem ${leetcodeId} to pattern ${options.pattern}\n`));
        } catch (err) {
            if (err.response?.status === 409) {
                console.log(chalk.yellow(`\n⚠ Problem ${leetcodeId} already exists\n`));
            } else {
                console.error(chalk.red(`\n❌ Error: ${err.response?.data?.error || err.message}\n`));
            }
        }
    });

// Confident command
program
    .command('confident <ids...>')
    .description('Mark pattern(s) as confident')
    .action((ids) => confidentCommand(ids, true));

// Unconfident command
program
    .command('unconfident <ids...>')
    .description('Remove confidence from pattern(s)')
    .action((ids) => confidentCommand(ids, false));

// History command
program
    .command('history')
    .description('Show recent activity')
    .option('--days <n>', 'Number of days', '7')
    .option('--json', 'Output as JSON')
    .action(async (options) => {
        const { api } = await import('../src/utils/api.js');
        const response = await api.get(`/stats/history?days=${options.days}`);
        if (options.json) {
            console.log(JSON.stringify(response.data, null, 2));
        } else {
            const chalk = (await import('chalk')).default;
            console.log(chalk.bold(`\n📅 Activity (last ${options.days} days)\n`));
            if (response.data.history.length === 0) {
                console.log('No activity yet.');
            } else {
                response.data.history.forEach(h => {
                    const diff = h.difficulty === 'Easy' ? chalk.green('Easy') :
                        h.difficulty === 'Medium' ? chalk.yellow('Medium') : chalk.red('Hard');
                    const date = new Date(h.solved_at).toLocaleDateString();
                    console.log(`  ${chalk.dim(date)} ${diff} ${h.title} (${h.pattern_name || 'Unmapped'})`);
                });
            }
        }
    });

program.parse();
