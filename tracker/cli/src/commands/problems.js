import chalk from 'chalk';
import { api } from '../utils/api.js';

export async function problemsCommand(options) {
    try {
        const params = [];

        if (options.pattern) {
            params.push(`pattern_id=${options.pattern}`);
        }
        if (options.unsolved) {
            params.push('solved=false');
        }
        if (options.unmapped) {
            params.push('unmapped=true');
        }

        const url = '/problems' + (params.length > 0 ? '?' + params.join('&') : '');
        const response = await api.get(url);

        if (options.json) {
            console.log(JSON.stringify(response.data, null, 2));
            return;
        }

        const { problems, total } = response.data;

        console.log(chalk.bold(`\n📋 Problems (showing ${problems.length} of ${total})\n`));

        for (const p of problems) {
            const status = p.is_solved ? chalk.green('✓') : chalk.dim('○');
            const diffColor = p.difficulty === 'Easy' ? chalk.green :
                p.difficulty === 'Medium' ? chalk.yellow :
                    p.difficulty === 'Hard' ? chalk.red : chalk.dim;
            const diff = p.difficulty ? diffColor(p.difficulty.padEnd(6)) : chalk.dim('?     ');
            const pattern = p.pattern_name ? chalk.dim(` [${p.pattern_name}]`) : '';

            console.log(`  ${status} ${p.leetcode_id.toString().padStart(4)}. ${diff} ${p.title}${pattern}`);
        }

        if (total > problems.length) {
            console.log(chalk.dim(`\n  ... and ${total - problems.length} more`));
        }

        console.log();
    } catch (err) {
        console.error(chalk.red('\n❌ Error:'), err.response?.data?.error || err.message);
        process.exit(1);
    }
}

export async function solveCommand(ids, options) {
    try {
        let solved = 0;
        const errors = [];

        for (const id of ids) {
            try {
                await api.post(`/problems/${id}/solve`, {
                    solved_without_hints: !options.hints,
                    time_taken_minutes: options.time ? parseInt(options.time) : null,
                    notes: options.notes
                });
                solved++;
                console.log(chalk.green(`✓ Marked ${id} as solved`));
            } catch (err) {
                if (err.response?.status === 404) {
                    errors.push(`Problem ${id} not found`);
                } else {
                    errors.push(`Failed to mark ${id}: ${err.message}`);
                }
            }
        }

        if (errors.length > 0) {
            console.log(chalk.yellow('\n⚠️  Some problems could not be marked:'));
            errors.forEach(e => console.log(chalk.dim(`   ${e}`)));
        }

        console.log(chalk.bold(`\n✅ Marked ${solved} problem(s) as solved\n`));
    } catch (err) {
        console.error(chalk.red('\n❌ Error:'), err.message);
        process.exit(1);
    }
}

export async function mapProblemCommand(problemId, options) {
    try {
        await api.put(`/problems/${problemId}/pattern`, {
            pattern_id: options.pattern
        });

        console.log(chalk.green(`\n✓ Problem ${problemId} mapped to pattern ${options.pattern}\n`));
    } catch (err) {
        if (err.response?.status === 404) {
            console.error(chalk.red(`\n❌ Problem or pattern not found\n`));
        } else {
            console.error(chalk.red('\n❌ Error:'), err.response?.data?.error || err.message);
        }
        process.exit(1);
    }
}
