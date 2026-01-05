---
description: Assess if user is confident in a pattern
---

1. Get pattern details:
   ```bash
   cd /home/neesh/all_projects/dsa_trainer && node cli/bin/dsa.js pattern <pattern_id> --json --include-problems
   ```

2. Check mastery threshold (recommended: 2+ medium and 1+ hard solved)

3. If threshold not met:
   - Get recommendation for this pattern:
     ```bash
     cd /home/neesh/all_projects/dsa_trainer && node cli/bin/dsa.js recommend --pattern <id> --json
     ```
   - Suggest they need more practice

4. If threshold met, ask 3 conceptual questions about the pattern:
   - When to use this pattern vs alternatives
   - Key insight or trick of the pattern
   - Time/space complexity analysis

5. Evaluate answers:
   - If all correct: Mark confident
     ```bash
     cd /home/neesh/all_projects/dsa_trainer && node cli/bin/dsa.js confident <pattern_id>
     ```
   - If incorrect: Explain the concepts and suggest more practice
