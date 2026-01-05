---
description: Run a DSA training session
---

1. Sync with LeetCode to get latest solved problems:
   ```bash
   cd /home/neesh/all_projects/dsa_trainer && node cli/bin/dsa.js sync
   ```

2. Check current status to understand progress:
   ```bash
   cd /home/neesh/all_projects/dsa_trainer && node cli/bin/dsa.js status --json
   ```

3. Get a problem recommendation:
   ```bash
   cd /home/neesh/all_projects/dsa_trainer && node cli/bin/dsa.js recommend --json
   ```

4. Open the recommended problem URL in the user's browser

5. After user solves the problem, mark it as solved:
   ```bash
   cd /home/neesh/all_projects/dsa_trainer && node cli/bin/dsa.js solve <leetcode_id>
   ```

6. Review the user's solution code and provide feedback on:
   - Correctness of the pattern applied
   - Time/space complexity
   - Code quality and readability
   - Alternative approaches

7. Ask if they want to continue with another problem or assess confidence:
   - If continuing: repeat from step 3
   - If assessing: run `/assess-confidence` workflow
