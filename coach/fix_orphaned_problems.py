#!/usr/bin/env python3
"""
Script to assign orphaned problems (pattern_id = NULL) to appropriate patterns
based on their LeetCode tags.
"""

import sqlite3
import json

DB_PATH = '/home/neesh/all_projects/dsa_trainer/server/data/dsa_trainer.db'
STATE_PATH = '/home/neesh/all_projects/dsa_ai_trainer/state.json'

# Tag to pattern_id mapping (priority order - first match wins)
# Format: (tag, pattern_id, pattern_name)
TAG_TO_PATTERN = [
    # Two Pointer patterns
    ('two-pointers', 1, 'Converging'),

    # Sliding Window patterns
    ('sliding-window', 9, 'Variable Size'),

    # Tree patterns
    ('binary-search-tree', 14, 'Recursive Inorder Traversal'),
    ('binary-tree', 12, 'Level Order Traversal'),
    ('tree', 12, 'Level Order Traversal'),

    # Graph patterns
    ('graph', 18, 'DFS - Connected Components'),
    ('breadth-first-search', 19, 'BFS - Connected Components'),
    ('depth-first-search', 18, 'DFS - Connected Components'),

    # DP patterns
    ('dynamic-programming', 30, 'Fibonacci Style'),

    # Heap patterns
    ('heap', 42, 'Top K Elements'),
    ('priority-queue', 42, 'Top K Elements'),

    # Backtracking patterns
    ('backtracking', 46, 'Subsets'),

    # Greedy patterns
    ('greedy', 58, 'Sorting Based'),

    # Binary Search patterns
    ('binary-search', 59, 'On Sorted Array/List'),

    # Stack patterns
    ('monotonic-stack', 65, 'Monotonic Stack'),
    ('stack', 64, 'Valid Parentheses Matching'),

    # Bit Manipulation patterns
    ('bit-manipulation', 70, 'Bitwise XOR'),

    # Linked List patterns
    ('linked-list', 74, 'In-place Reversal'),

    # Array & Matrix patterns
    ('matrix', 80, 'Spiral Traversal'),
    ('prefix-sum', 82, 'Prefix/Suffix Products'),

    # String patterns
    ('string', 86, 'Palindrome Check'),

    # Design patterns
    ('design', 93, 'Design'),

    # Hash table -> often can be Two Pointer or Array problems
    ('hash-table', 81, 'In-place Marking'),

    # Sorting -> Greedy or Array
    ('sorting', 58, 'Sorting Based'),

    # Math -> Skip (no good category)
    # Database -> Skip (SQL problems)
]

# Tags to skip (no matching pattern category)
SKIP_TAGS = {'math', 'database', 'simulation', 'enumeration', 'counting',
             'number-theory', 'combinatorics', 'geometry', 'interactive',
             'concurrency', 'brainteaser', 'game-theory', 'data-stream',
             'iterator', 'shell', 'memoization', 'divide-and-conquer',
             'recursion', 'quickselect', 'bucket-sort', 'radix-sort',
             'counting-sort', 'merge-sort', 'topological-sort', 'ordered-set',
             'line-sweep', 'rolling-hash', 'hash-function', 'bitmask',
             'trie', 'segment-tree', 'binary-indexed-tree', 'suffix-array',
             'shortest-path', 'minimum-spanning-tree', 'eulerian-circuit',
             'strongly-connected-component', 'biconnected-component',
             'rejection-sampling', 'reservoir-sampling', 'probability-and-statistics'}


def get_pattern_for_problem(tags_json):
    """Determine the best pattern_id for a problem based on its tags."""
    try:
        tags = json.loads(tags_json) if tags_json else []
    except json.JSONDecodeError:
        return None, None

    tags_set = set(tags)

    # Check if all tags are in skip list
    if tags_set and tags_set.issubset(SKIP_TAGS):
        return None, 'skip'

    # Find first matching tag
    for tag, pattern_id, pattern_name in TAG_TO_PATTERN:
        if tag in tags_set:
            return pattern_id, pattern_name

    return None, None


def main():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    # Get all orphaned problems
    cursor.execute('''
        SELECT id, title, difficulty, tags
        FROM problems
        WHERE pattern_id IS NULL
        ORDER BY id
    ''')
    orphaned = cursor.fetchall()

    print(f"Found {len(orphaned)} orphaned problems\n")

    assigned = []
    skipped = []
    unmatched = []

    for prob_id, title, difficulty, tags in orphaned:
        pattern_id, pattern_name = get_pattern_for_problem(tags)

        if pattern_id:
            assigned.append((prob_id, title, difficulty, pattern_id, pattern_name))
        elif pattern_name == 'skip':
            skipped.append((prob_id, title, tags))
        else:
            unmatched.append((prob_id, title, tags))

    # Print summary
    print("=== ASSIGNED ===")
    for prob_id, title, difficulty, pattern_id, pattern_name in assigned:
        print(f"  [{difficulty}] {title} -> {pattern_name} (pattern_id={pattern_id})")

    print(f"\n=== SKIPPED (no matching category) ===")
    for prob_id, title, tags in skipped:
        print(f"  {title}: {tags}")

    print(f"\n=== UNMATCHED (needs review) ===")
    for prob_id, title, tags in unmatched:
        print(f"  {title}: {tags}")

    print(f"\n=== SUMMARY ===")
    print(f"  Assigned: {len(assigned)}")
    print(f"  Skipped:  {len(skipped)}")
    print(f"  Unmatched: {len(unmatched)}")

    # Confirm before updating
    if assigned:
        confirm = input(f"\nUpdate {len(assigned)} problems in database? (y/n): ")
        if confirm.lower() == 'y':
            for prob_id, title, difficulty, pattern_id, pattern_name in assigned:
                cursor.execute(
                    'UPDATE problems SET pattern_id = ? WHERE id = ?',
                    (pattern_id, prob_id)
                )
            conn.commit()
            print(f"\nUpdated {len(assigned)} problems!")

            # Update state.json
            update_state_json(cursor)
        else:
            print("Aborted.")

    conn.close()


def update_state_json(cursor):
    """Update state.json with new category counts."""
    # Get updated counts
    cursor.execute('''
        SELECT c.name, COUNT(pr.id) as total
        FROM categories c
        LEFT JOIN patterns pat ON pat.category_id = c.id
        LEFT JOIN problems pr ON pr.pattern_id = pat.id
        GROUP BY c.id
        ORDER BY c.order_num
    ''')

    category_totals = {row[0]: row[1] for row in cursor.fetchall()}

    # Get solved counts
    cursor.execute('''
        SELECT c.name, COUNT(up.id) as solved
        FROM categories c
        LEFT JOIN patterns pat ON pat.category_id = c.id
        LEFT JOIN problems pr ON pr.pattern_id = pat.id
        LEFT JOIN user_progress up ON up.problem_id = pr.id
        GROUP BY c.id
    ''')
    category_solved = {row[0]: row[1] for row in cursor.fetchall()}

    # Load and update state.json
    with open(STATE_PATH, 'r') as f:
        state = json.load(f)

    for cat_name, total in category_totals.items():
        solved = category_solved.get(cat_name, 0)
        pct = round((solved / total * 100), 1) if total > 0 else 0
        state['category_progress'][cat_name] = {
            'solved': solved,
            'total': total,
            'percentage': pct
        }

    # Update total_problems_solved
    cursor.execute('SELECT COUNT(*) FROM user_progress')
    state['total_problems_solved'] = cursor.fetchone()[0]

    with open(STATE_PATH, 'w') as f:
        json.dump(state, f, indent=2)

    print("Updated state.json with new counts!")


if __name__ == '__main__':
    main()
