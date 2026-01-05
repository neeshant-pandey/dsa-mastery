import chalk from 'chalk';
import ora from 'ora';
import { api } from '../utils/api.js';

export async function syncCommand(options) {
    const spinner = ora('Syncing with LeetCode...').start();

    try {
        const response = await api.post('/sync', { recent: options.recent });
        spinner.stop();

        if (options.json) {
            console.log(JSON.stringify(response.data, null, 2));
        } else {
            console.log(chalk.green('\n✅ Sync complete!'));
            console.log(`   Added: ${chalk.bold(response.data.added)} new problems`);
            console.log(`   Updated: ${chalk.bold(response.data.updated)} problems`);
            console.log(`   Total synced: ${chalk.bold(response.data.total)} problems\n`);
        }
    } catch (err) {
        spinner.stop();
        console.error(chalk.red('\n❌ Sync failed:'), err.response?.data?.error || err.message);
        if (err.response?.data?.details) {
            console.error(chalk.dim(`   ${err.response.data.details}`));
        }
        process.exit(1);
    }
}
