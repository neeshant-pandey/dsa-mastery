# Binary Search on Answer (Search Space Reduction)

## Core Concept

Instead of searching through an array, we binary search through the **space of possible answers**. We define a condition function that tells us if a given answer is feasible, then find the optimal feasible answer.

**Key insight**: If the answer space is monotonic (all feasible answers are contiguous), we can binary search to find the boundary.

## When to Use

**Keywords to spot:**
- "Minimize the maximum..."
- "Maximize the minimum..."
- "Kth smallest/largest"
- "Minimum time/capacity to complete..."
- "Can we achieve X in Y time/operations?"

**Constraints that suggest this pattern:**
- Answer is a number in a known range
- Checking if answer is valid can be done in O(n) or O(n log n)
- Monotonic feasibility: if X works, all values > X (or < X) also work

## Time/Space Complexity

- **Time**: O(n × log(answer_range)) - binary search × feasibility check
- **Space**: O(1) typically

## Code Template

```python
def binary_search_answer(low, high, is_feasible):
    """
    Find minimum feasible answer.
    is_feasible(mid) returns True if mid is a valid answer.

    Assumes: if mid is feasible, all values >= mid are also feasible.
    We want the MINIMUM feasible.
    """
    result = high  # or -1 if might not exist

    while low <= high:
        mid = (low + high) // 2

        if is_feasible(mid):
            result = mid      # mid works, try smaller
            high = mid - 1
        else:
            low = mid + 1     # mid doesn't work, need larger

    return result


def binary_search_maximum(low, high, is_feasible):
    """
    Find maximum feasible answer.

    Assumes: if mid is feasible, all values <= mid are also feasible.
    We want the MAXIMUM feasible.
    """
    result = low  # or -1

    while low <= high:
        mid = (low + high) // 2

        if is_feasible(mid):
            result = mid      # mid works, try larger
            low = mid + 1
        else:
            high = mid - 1    # mid doesn't work, need smaller

    return result


# Example: Koko Eating Bananas
def min_eating_speed(piles, h):
    """
    Find minimum speed k to eat all bananas in h hours.
    """
    import math

    def can_finish(k):
        hours = sum(math.ceil(pile / k) for pile in piles)
        return hours <= h

    low, high = 1, max(piles)

    while low < high:
        mid = (low + high) // 2
        if can_finish(mid):
            high = mid      # can finish, try slower
        else:
            low = mid + 1   # too slow

    return low


# Example: Split Array Largest Sum
def split_array(nums, k):
    """
    Split nums into k subarrays to minimize the largest sum.
    """
    def can_split(max_sum):
        count = 1
        current_sum = 0
        for num in nums:
            if current_sum + num > max_sum:
                count += 1
                current_sum = num
            else:
                current_sum += num
        return count <= k

    low, high = max(nums), sum(nums)

    while low < high:
        mid = (low + high) // 2
        if can_split(mid):
            high = mid      # can split with this max, try smaller
        else:
            low = mid + 1   # can't split, need larger max

    return low


# Example: Capacity To Ship Packages
def ship_within_days(weights, days):
    """
    Find minimum ship capacity to ship all in given days.
    """
    def can_ship(capacity):
        day_count = 1
        current_load = 0
        for w in weights:
            if current_load + w > capacity:
                day_count += 1
                current_load = w
            else:
                current_load += w
        return day_count <= days

    low, high = max(weights), sum(weights)

    while low < high:
        mid = (low + high) // 2
        if can_ship(mid):
            high = mid
        else:
            low = mid + 1

    return low
```

## Common Variations

1. **Minimize maximum** - Find smallest value where condition is satisfied
2. **Maximize minimum** - Find largest value where condition is satisfied
3. **Kth element** - Binary search on value, count elements <= mid
4. **Time-based** - Can we finish in T time with resource R?
5. **Allocation** - Can we allocate with limit X?

## Example Problems

| Problem | Difficulty | Key Insight |
|---------|------------|-------------|
| [Koko Eating Bananas](https://leetcode.com/problems/koko-eating-bananas/) | Medium | Min speed to finish in time |
| [Split Array Largest Sum](https://leetcode.com/problems/split-array-largest-sum/) | Hard | Minimize max subarray sum |
| [Capacity To Ship](https://leetcode.com/problems/capacity-to-ship-packages-within-d-days/) | Medium | Min capacity to ship in days |
| [Magnetic Force](https://leetcode.com/problems/magnetic-force-between-two-balls/) | Medium | Maximize min distance |
| [Kth Smallest in Matrix](https://leetcode.com/problems/kth-smallest-element-in-a-sorted-matrix/) | Medium | Count elements <= mid |

## Common Mistakes & Pitfalls

### 1. Wrong boundary initialization
**Mistake**: Setting low/high incorrectly
**Why it fails**: Answer might be outside your search range
**Fix**:
- For "minimum capacity": low = max(single_item), high = sum(all_items)
- For "maximum minimum": low = 0 or min_gap, high = max_possible_gap

### 2. Incorrect feasibility function
**Mistake**: Off-by-one in checking if mid is valid
**Why it fails**: Edge cases where exactly mid works/doesn't work
**Fix**: Carefully verify feasibility logic with examples

### 3. Infinite loop with low < high
**Mistake**: Not converging to single answer
**Why it fails**: mid calculation or update logic wrong
**Fix**: Use `low < high` with `high = mid` (not `mid - 1`) for minimum problems

### 4. Confusing minimize vs maximize
**Mistake**: Using wrong template for the problem type
**Why it fails**: Minimize needs high = mid, maximize needs low = mid + 1
**Fix**:
- Minimize feasible: if feasible, `high = mid`, else `low = mid + 1`
- Maximize feasible: if feasible, `low = mid + 1`, else `high = mid - 1`

### 5. Feasibility check not O(n)
**Mistake**: Expensive feasibility check
**Why it fails**: Overall complexity becomes too high
**Fix**: Design feasibility to be linear or log-linear

## Pattern Recognition Tips

**"Minimize the maximum"** → Binary search on "what's the max allowed?" → Find smallest max that works
**"Maximize the minimum"** → Binary search on "what's the min we can guarantee?" → Find largest min that works
**"Can we do X with Y?"** → Likely feasibility function for binary search
**"Kth smallest"** → Count elements <= mid, binary search on value

## Related Patterns

- **Binary Search on Array**: Direct search in sorted array
- **Two Pointers**: Sometimes can replace binary search
- **Greedy**: Often used inside feasibility check
