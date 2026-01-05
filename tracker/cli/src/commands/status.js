import chalk from 'chalk';
import { api } from '../utils/api.js';

export async function statusCommand(options) {
    try {
        if (options.patterns) {
            // Per-pattern breakdown
            const response = await api.get('/stats/patterns');

            if (options.json) {
                console.log(JSON.stringify(response.data, null, 2));
                return;
            }

            console.log(chalk.bold('\n📊 Pattern Progress\n'));

            let currentCategory = '';
            for (const p of response.data.patterns) {
                if (p.category !== currentCategory) {
                    currentCategory = p.category;
                    console.log(chalk.bold.cyan(`\n  ${currentCategory}`));
                }

                const bar = createProgressBar(p.solved, p.total, 15);
                const status = p.is_confident ? chalk.green('✓') : ' ';
                const pct = p.mastery;

                console.log(`    ${status} ${chalk.dim(`#${p.pattern_number.toString().padStart(2)}`)} ${p.name.padEnd(30)} ${bar} ${pct}%`);
            }
            console.log();
        } else {
            // Overall summary
            const response = await api.get('/stats');

            if (options.json) {
                console.log(JSON.stringify(response.data, null, 2));
                return;
            }

            const s = response.data;

            console.log(chalk.bold('\n🎯 DSA Training Progress\n'));

            // Overall progress
            const overallBar = createProgressBar(s.solved_problems, s.total_problems, 30);
            console.log(`  Problems:  ${overallBar} ${s.solved_problems}/${s.total_problems} (${Math.round(s.overall_mastery * 100)}%)`);

            // By difficulty
            console.log(`\n  By Difficulty:`);
            console.log(`    ${chalk.green('Easy')}:   ${createProgressBar(s.by_difficulty.easy.solved, s.by_difficulty.easy.total, 20)} ${s.by_difficulty.easy.solved}/${s.by_difficulty.easy.total}`);
            console.log(`    ${chalk.yellow('Medium')}: ${createProgressBar(s.by_difficulty.medium.solved, s.by_difficulty.medium.total, 20)} ${s.by_difficulty.medium.solved}/${s.by_difficulty.medium.total}`);
            console.log(`    ${chalk.red('Hard')}:   ${createProgressBar(s.by_difficulty.hard.solved, s.by_difficulty.hard.total, 20)} ${s.by_difficulty.hard.solved}/${s.by_difficulty.hard.total}`);

            // Pattern status
            console.log(`\n  Patterns:`);
            console.log(`    ✅ Mastered:    ${chalk.green(s.mastered)}`);
            console.log(`    🔄 In Progress: ${chalk.yellow(s.in_progress)}`);
            console.log(`    ⬜ Not Started: ${chalk.dim(s.not_started)}`);

            // Weakest patterns
            if (s.weakest_patterns.length > 0) {
                console.log(`\n  ${chalk.bold('🎯 Focus Areas:')}`);
                for (const p of s.weakest_patterns.slice(0, 3)) {
                    console.log(`    • #${p.pattern_number} ${p.name} (${p.solved}/${p.total} solved)`);
                }
            }

            console.log();
        }
    } catch (err) {
        console.error(chalk.red('\n❌ Error:'), err.response?.data?.error || err.message);
        process.exit(1);
    }
}

function createProgressBar(value, total, width) {
    if (total === 0) return chalk.dim('─'.repeat(width));

    const filled = Math.round((value / total) * width);
    const empty = width - filled;

    const filledStr = '█'.repeat(filled);
    const emptyStr = '░'.repeat(empty);

    return chalk.green(filledStr) + chalk.dim(emptyStr);
}
