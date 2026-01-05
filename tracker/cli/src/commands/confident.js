import chalk from 'chalk';
import { api } from '../utils/api.js';

export async function confidentCommand(ids, isConfident) {
    try {
        let updated = 0;
        const errors = [];

        for (const id of ids) {
            try {
                await api.put(`/patterns/${id}/confidence`, {
                    is_confident: isConfident
                });
                updated++;

                if (isConfident) {
                    console.log(chalk.green(`✓ Pattern #${id} marked as confident`));
                } else {
                    console.log(chalk.yellow(`○ Confidence removed from pattern #${id}`));
                }
            } catch (err) {
                if (err.response?.status === 404) {
                    errors.push(`Pattern ${id} not found`);
                } else {
                    errors.push(`Failed to update ${id}: ${err.message}`);
                }
            }
        }

        if (errors.length > 0) {
            console.log(chalk.yellow('\n⚠️  Some patterns could not be updated:'));
            errors.forEach(e => console.log(chalk.dim(`   ${e}`)));
        }

        console.log(chalk.bold(`\n✅ Updated ${updated} pattern(s)\n`));
    } catch (err) {
        console.error(chalk.red('\n❌ Error:'), err.message);
        process.exit(1);
    }
}
