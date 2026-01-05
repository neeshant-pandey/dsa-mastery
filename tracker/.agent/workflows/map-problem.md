---
description: Map a solved problem to its pattern
---

1. Get the problem details from LeetCode (problem ID or slug)

2. Analyze the problem and determine which pattern it uses

3. Check available patterns:
   ```bash
   cd /home/neesh/all_projects/dsa_trainer && node cli/bin/dsa.js status --patterns --json
   ```

4. Confirm with user which pattern the problem belongs to

5. Map the problem to the pattern:
   ```bash
   cd /home/neesh/all_projects/dsa_trainer && node cli/bin/dsa.js map-problem <leetcode_id> --pattern <pattern_id>
   ```

6. Mark as solved if not already:
   ```bash
   cd /home/neesh/all_projects/dsa_trainer && node cli/bin/dsa.js solve <leetcode_id>
   ```
