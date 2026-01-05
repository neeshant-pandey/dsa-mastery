import chalk from 'chalk';
import { api } from '../utils/api.js';

export async function patternCommand(id, options) {
    try {
        const response = await api.get(`/patterns/${id}`);
        const { pattern, problems } = response.data;

        if (options.json) {
            console.log(JSON.stringify(response.data, null, 2));
            return;
        }

        // Group problems by difficulty
        const byDiff = {
            Easy: problems.filter(p => p.difficulty === 'Easy'),
            Medium: problems.filter(p => p.difficulty === 'Medium'),
            Hard: problems.filter(p => p.difficulty === 'Hard'),
            Unknown: problems.filter(p => !p.difficulty)
        };

        const totalSolved = problems.filter(p => p.is_solved).length;

        console.log(chalk.bold(`\n📘 Pattern #${pattern.pattern_number}: ${pattern.name}\n`));
        console.log(`  Category: ${chalk.cyan(pattern.category_name)}`);
        console.log(`  Progress: ${totalSolved}/${problems.length} solved`);
        console.log(`  Confident: ${pattern.is_confident ? chalk.green('Yes ✓') : chalk.dim('No')}`);

        if (pattern.leetcode_tags && pattern.leetcode_tags.length > 0) {
            console.log(`  LeetCode Tags: ${chalk.dim(pattern.leetcode_tags.join(', '))}`);
        }

        if (options.includeProblems || problems.length <= 20) {
            console.log(chalk.bold('\n  Problems:\n'));

            for (const [diff, probs] of Object.entries(byDiff)) {
                if (probs.length === 0) continue;

                const color = diff === 'Easy' ? chalk.green :
                    diff === 'Medium' ? chalk.yellow :
                        diff === 'Hard' ? chalk.red : chalk.dim;

                console.log(color(`  ${diff} (${probs.filter(p => p.is_solved).length}/${probs.length}):`));

                for (const p of probs) {
                    const status = p.is_solved ? chalk.green('✓') : chalk.dim('○');
                    const curated = p.is_from_md ? chalk.dim(' 📚') : '';
                    console.log(`    ${status} ${p.leetcode_id}. ${p.title}${curated}`);
                }
            }
        } else {
            console.log(chalk.dim(`\n  ${problems.length} problems (use --include-problems to list)`));
        }

        console.log();
    } catch (err) {
        if (err.response?.status === 404) {
            console.error(chalk.red(`\n❌ Pattern not found: ${id}\n`));
        } else {
            console.error(chalk.red('\n❌ Error:'), err.response?.data?.error || err.message);
        }
        process.exit(1);
    }
}
