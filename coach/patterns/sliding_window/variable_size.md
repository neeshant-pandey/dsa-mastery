# Variable Size Sliding Window

## Core Concept

A window that expands and contracts based on conditions. Expand by moving right pointer, contract by moving left pointer. The window size changes dynamically to satisfy constraints.

**Key insight**: Instead of checking all subarrays O(n²), we maintain a valid window and adjust its boundaries.

## When to Use

**Keywords to spot:**
- "Longest/shortest subarray with..."
- "Minimum window containing..."
- "Maximum sum subarray with at most K distinct..."
- "Subarray/substring with constraint"
- "Contiguous" elements

**Constraints that suggest this pattern:**
- Finding optimal contiguous sequence
- Constraint on window content (sum, distinct count, characters)
- Need to track some property that can be updated incrementally

## Time/Space Complexity

- **Time**: O(n) - each element added/removed at most once
- **Space**: O(k) where k is size of tracking structure (hash map, etc.)

## Code Template

```python
def variable_window_longest(arr, constraint):
    """
    Find LONGEST window satisfying constraint.
    Expand right always, shrink left when invalid.
    """
    left = 0
    max_length = 0
    window_state = {}  # or counter, sum, etc.

    for right in range(len(arr)):
        # Expand: add arr[right] to window
        # Update window_state

        # Shrink: while window invalid
        while not is_valid(window_state, constraint):
            # Remove arr[left] from window
            # Update window_state
            left += 1

        # Window is valid, update answer
        max_length = max(max_length, right - left + 1)

    return max_length


def variable_window_shortest(arr, constraint):
    """
    Find SHORTEST window satisfying constraint.
    Expand until valid, then shrink while still valid.
    """
    left = 0
    min_length = float('inf')
    window_state = {}

    for right in range(len(arr)):
        # Expand: add arr[right] to window

        # Shrink: while window is VALID (we want minimum)
        while is_valid(window_state, constraint):
            min_length = min(min_length, right - left + 1)
            # Remove arr[left] from window
            left += 1

    return min_length if min_length != float('inf') else 0


# Example: Longest substring with at most K distinct characters
def longest_k_distinct(s, k):
    from collections import defaultdict

    char_count = defaultdict(int)
    left = 0
    max_length = 0

    for right in range(len(s)):
        # Expand
        char_count[s[right]] += 1

        # Shrink while invalid (more than k distinct)
        while len(char_count) > k:
            char_count[s[left]] -= 1
            if char_count[s[left]] == 0:
                del char_count[s[left]]
            left += 1

        max_length = max(max_length, right - left + 1)

    return max_length


# Example: Minimum window substring
def min_window(s, t):
    from collections import Counter

    need = Counter(t)
    have = {}
    have_count = 0
    need_count = len(need)

    left = 0
    result = ""
    min_len = float('inf')

    for right in range(len(s)):
        # Expand
        char = s[right]
        have[char] = have.get(char, 0) + 1
        if char in need and have[char] == need[char]:
            have_count += 1

        # Shrink while valid
        while have_count == need_count:
            # Update answer
            if right - left + 1 < min_len:
                min_len = right - left + 1
                result = s[left:right+1]

            # Remove left
            left_char = s[left]
            have[left_char] -= 1
            if left_char in need and have[left_char] < need[left_char]:
                have_count -= 1
            left += 1

    return result
```

## Common Variations

1. **Longest with at most K distinct** - Shrink when > K
2. **Shortest containing all** - Shrink while valid
3. **Maximum sum with constraint** - Track sum in window
4. **Longest without repeating** - Use set to track uniqueness
5. **Minimum size subarray sum** - Find shortest >= target

## Example Problems

| Problem | Difficulty | Key Insight |
|---------|------------|-------------|
| [Longest Substring Without Repeating](https://leetcode.com/problems/longest-substring-without-repeating-characters/) | Medium | Set for uniqueness |
| [Minimum Window Substring](https://leetcode.com/problems/minimum-window-substring/) | Hard | Counter matching |
| [Longest Repeating Character Replacement](https://leetcode.com/problems/longest-repeating-character-replacement/) | Medium | max_count + k >= window |
| [Minimum Size Subarray Sum](https://leetcode.com/problems/minimum-size-subarray-sum/) | Medium | Shrink when sum >= target |
| [Fruit Into Baskets](https://leetcode.com/problems/fruit-into-baskets/) | Medium | At most 2 distinct |

## Common Mistakes & Pitfalls

### 1. Confusing longest vs shortest logic
**Mistake**: Using "shrink while invalid" for shortest problems
**Why it fails**: For shortest, you want to shrink while VALID to minimize
**Fix**:
- Longest: shrink while invalid, update after shrinking
- Shortest: shrink while valid, update before shrinking

### 2. Not cleaning up hash map entries
**Mistake**: Leaving zero-count entries in hash map
**Why it fails**: `len(dict)` counts keys with value 0
**Fix**: Delete key when count reaches 0: `if count == 0: del map[key]`

### 3. Off-by-one in window size
**Mistake**: Using `right - left` instead of `right - left + 1`
**Why it fails**: Window from index 2 to 4 has 3 elements, not 2
**Fix**: Always `right - left + 1` for inclusive window size

### 4. Wrong order of operations
**Mistake**: Updating answer before ensuring window is valid
**Why it fails**: You record invalid window states
**Fix**: For longest: expand, shrink to valid, then update. For shortest: expand, update while valid, then shrink.

### 5. Not handling empty result
**Mistake**: Returning uninitialized answer
**Why it fails**: If no valid window exists, min_length stays infinity
**Fix**: Check `if min_length == float('inf'): return default`

## Pattern Recognition Tips

**"Longest"** → Expand always, shrink when invalid, update after shrinking
**"Shortest"** → Expand until valid, update, shrink while still valid
**"At most K"** → Shrink when exceeds K
**"Exactly K"** → Often: atMost(K) - atMost(K-1)
**"Contains all of X"** → Track what's needed, shrink when have all

## Related Patterns

- **Fixed Size Window**: Simpler, window size constant
- **Two Pointers**: Similar structure, different semantics
- **Prefix Sum**: For range sum queries without modification
