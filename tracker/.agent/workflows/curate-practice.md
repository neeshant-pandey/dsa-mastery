---
description: Curate practice problems for a DSA pattern
---

# Curate Practice Problems for Pattern

Use this workflow to find and verify practice problems for a specific pattern.

## Steps

1. Get pattern details:
   ```bash
   cd /home/neesh/all_projects/dsa_trainer && node cli/bin/dsa.js pattern <PATTERN_NUMBER> --json
   ```

2. Note the pattern name, category, and leetcode_tags from the output.

3. Search LeetCode for problems with those tags:
   - Go to https://leetcode.com/problemset/
   - Filter by the relevant tags (e.g., "two-pointers", "array")
   - Look for problems NOT already in the learning set

4. For each candidate problem:
   - Read the problem description
   - Verify it genuinely uses the pattern (not just tagged with it)
   - Check it's not a duplicate of existing learning problems

5. Add verified practice problems:
   ```bash
   cd /home/neesh/all_projects/dsa_trainer && node cli/bin/dsa.js add-practice <LEETCODE_ID> --pattern <PATTERN_NUMBER>
   ```

## AI Agent Prompt

If running this via an AI agent, use this prompt:

---

**Prompt for AI Agent:**

```
I need you to curate practice problems for Pattern #<N>: <PATTERN_NAME>.

Current learning problems for this pattern:
<LIST_FROM_CLI_OUTPUT>

Your task:
1. Search LeetCode for problems tagged with: <TAGS>
2. Find 5-10 problems that genuinely use the <PATTERN_NAME> pattern
3. Exclude any problems already in the learning list
4. For each candidate, briefly explain why it fits the pattern
5. Return the list of LeetCode IDs and titles

Focus on problems that:
- Require the core technique of <PATTERN_NAME>
- Have good difficulty distribution (2 easy, 4-5 medium, 2-3 hard)
- Are well-known or frequently asked

Do NOT include problems that:
- Only tangentially use the pattern
- Are tagged incorrectly
- Are duplicates or very similar to learning problems
```

---

## Example

For Pattern #1 (Converging Two Pointer):
- Tags: two-pointers, array
- Look for problems where you need two pointers moving toward each other
- Good examples: Sort Colors (75), Remove Duplicates (26), Valid Palindrome (125)
