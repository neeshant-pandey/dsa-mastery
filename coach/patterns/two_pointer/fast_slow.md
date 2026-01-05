# Fast & Slow Pointers (Floyd's Tortoise and Hare)

## Core Concept

Two pointers move at different speeds through a sequence. The fast pointer moves 2 steps while slow moves 1 step. Used primarily for cycle detection and finding middle elements.

**Key insight**: If there's a cycle, fast will eventually catch up to slow (they'll meet inside the cycle).

## When to Use

**Keywords to spot:**
- "Cycle detection", "loop in linked list"
- "Find middle of linked list"
- "Happy number" (digit cycle)
- "Circular array"
- "Find duplicate number" (without extra space)

**Constraints that suggest this pattern:**
- Linked list problems asking about cycles
- O(1) space requirement with potential cycles
- Finding middle without knowing length

## Time/Space Complexity

- **Time**: O(n) - fast pointer traverses at most 2n nodes
- **Space**: O(1) - only two pointers

## Code Template

```python
def has_cycle(head):
    """
    Detect if linked list has a cycle.
    """
    if not head or not head.next:
        return False

    slow = head
    fast = head

    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next

        if slow == fast:
            return True

    return False


def find_cycle_start(head):
    """
    Find where the cycle begins.
    After detection, reset one pointer to head.
    Move both at same speed - they meet at cycle start.
    """
    if not head or not head.next:
        return None

    slow = fast = head

    # Phase 1: Detect cycle
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow == fast:
            break
    else:
        return None  # No cycle

    # Phase 2: Find cycle start
    slow = head
    while slow != fast:
        slow = slow.next
        fast = fast.next

    return slow


def find_middle(head):
    """
    Find middle node. If even length, returns second middle.
    """
    slow = fast = head

    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next

    return slow


def find_duplicate(nums):
    """
    Find duplicate in array [1,n] with n+1 elements.
    Treat array as linked list: index -> nums[index]
    """
    slow = fast = nums[0]

    # Phase 1: Find intersection
    while True:
        slow = nums[slow]
        fast = nums[nums[fast]]
        if slow == fast:
            break

    # Phase 2: Find entrance to cycle (duplicate)
    slow = nums[0]
    while slow != fast:
        slow = nums[slow]
        fast = nums[fast]

    return slow
```

## Common Variations

1. **Cycle Detection** - Just check if cycle exists
2. **Cycle Start** - Find where cycle begins
3. **Cycle Length** - After meeting, count until meet again
4. **Middle of List** - Fast reaches end when slow at middle
5. **Happy Number** - Sum of digit squares cycle detection

## Example Problems

| Problem | Difficulty | Key Insight |
|---------|------------|-------------|
| [Linked List Cycle](https://leetcode.com/problems/linked-list-cycle/) | Easy | Basic detection |
| [Linked List Cycle II](https://leetcode.com/problems/linked-list-cycle-ii/) | Medium | Find cycle start |
| [Middle of Linked List](https://leetcode.com/problems/middle-of-the-linked-list/) | Easy | Fast ends, slow at middle |
| [Happy Number](https://leetcode.com/problems/happy-number/) | Easy | Digit sum cycle |
| [Find Duplicate Number](https://leetcode.com/problems/find-the-duplicate-number/) | Medium | Array as linked list |

## Common Mistakes & Pitfalls

### 1. Null pointer exception
**Mistake**: Not checking `fast.next` before accessing `fast.next.next`
**Why it fails**: If fast.next is None, can't access .next
**Fix**: Always check `while fast and fast.next`

### 2. Wrong initialization for cycle start
**Mistake**: Starting both pointers at head for cycle start detection
**Why it fails**: The math only works if they start together in phase 1
**Fix**: Phase 1 finds meeting point, then reset one to head

### 3. Confusing middle for odd vs even length
**Mistake**: Not knowing which middle you're getting
**Why it fails**: Even length lists have two "middles"
**Fix**: With standard template, you get second middle. Adjust if needed.

### 4. Infinite loop in array cycle problems
**Mistake**: Not recognizing when array represents a linked list
**Why it fails**: Array indices follow chain: `i -> nums[i] -> nums[nums[i]]`
**Fix**: Understand the mapping: index is "node", value is "next pointer"

### 5. Off-by-one in cycle length
**Mistake**: Counting nodes wrong when finding cycle length
**Why it fails**: Either double-counting meeting point or missing it
**Fix**: After meeting, count: `do { count++; ptr = ptr.next } while ptr != meeting_point`

## Why the Math Works

**Cycle start detection:**
```
Let:
- Distance from head to cycle start = F
- Distance from cycle start to meeting point = a
- Cycle length = C

When they meet:
- Slow traveled: F + a
- Fast traveled: F + a + nC (went around cycle n times)
- Fast traveled 2x slow: 2(F + a) = F + a + nC
- Therefore: F + a = nC
- Therefore: F = nC - a = (n-1)C + (C - a)

This means: distance from head to cycle start (F)
equals distance from meeting point to cycle start (C - a)
plus some complete cycles.

So if one pointer starts at head and one at meeting point,
moving at same speed, they meet at cycle start!
```

## Related Patterns

- **Converging Two Pointers**: Both move toward middle
- **Sliding Window**: Fixed or variable window on array
- **In-place Linked List Reversal**: Restructuring list
