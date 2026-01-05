import chalk from 'chalk';
import { api } from '../utils/api.js';

export async function recommendCommand(options) {
    try {
        let url = '/recommend';
        const params = [];

        if (options.pattern) {
            params.push(`pattern_id=${options.pattern}`);
        }
        if (options.hard) {
            params.push('difficulty=Hard');
        }

        if (params.length > 0) {
            url += '?' + params.join('&');
        }

        const response = await api.get(url);
        const data = response.data;

        if (options.json) {
            console.log(JSON.stringify(data, null, 2));
            return;
        }

        if (!data.problem) {
            console.log(chalk.yellow(`\n⚠️  ${data.reason}\n`));
            return;
        }

        const p = data.problem;
        const diffColor = p.difficulty === 'Easy' ? chalk.green :
            p.difficulty === 'Medium' ? chalk.yellow : chalk.red;

        console.log(chalk.bold('\n🎯 Recommended Problem\n'));
        console.log(`  ${chalk.bold(p.leetcode_id)}. ${p.title}`);
        console.log(`  Difficulty: ${diffColor(p.difficulty)}`);
        console.log(`  Pattern: ${chalk.cyan(`#${p.pattern.pattern_number} ${p.pattern.name}`)} (${p.pattern.category})`);
        console.log(`  URL: ${chalk.dim(p.url)}`);

        if (p.is_from_md) {
            console.log(chalk.dim('  📚 Curated problem from mastering_dsa'));
        }

        console.log(`\n  ${chalk.italic(data.reason)}`);

        // Progress
        const prog = data.your_progress;
        console.log(`\n  Your progress: ${prog.pattern_solved}/${prog.pattern_total} solved`);
        if (prog.is_confident) {
            console.log(chalk.green('  ✓ You are confident in this pattern'));
        }

        // Alternatives
        if (data.alternatives && data.alternatives.length > 0) {
            console.log(chalk.dim('\n  Alternatives:'));
            for (const alt of data.alternatives) {
                const altColor = alt.difficulty === 'Easy' ? chalk.green :
                    alt.difficulty === 'Medium' ? chalk.yellow : chalk.red;
                console.log(chalk.dim(`    • ${alt.leetcode_id}. ${alt.title} (${altColor(alt.difficulty)})`));
            }
        }

        console.log();
    } catch (err) {
        console.error(chalk.red('\n❌ Error:'), err.response?.data?.error || err.message);
        process.exit(1);
    }
}
