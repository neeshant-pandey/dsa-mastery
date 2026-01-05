# Converging Two Pointers

## Core Concept

Two pointers start at opposite ends of a sorted array/string and move toward each other based on a condition. This technique exploits the sorted property to eliminate portions of the search space in O(1) decisions.

## When to Use

**Keywords to spot:**
- "Two sum", "pair with sum", "triplet"
- "Sorted array" + finding pairs
- "Container with most water", "trapping rain water"
- "Palindrome" checks
- "Sum equals/closest to target"

**Constraints that suggest this pattern:**
- Array is sorted (or can be sorted without affecting answer)
- Need to find pairs/triplets satisfying a condition
- O(n) or O(n²) expected (not O(n log n) binary search)

## Time/Space Complexity

- **Time**: O(n) for single pass, O(n²) for nested (like 3sum)
- **Space**: O(1) typically (in-place pointers)

## Code Template

```python
def converging_two_pointer(arr, target):
    """
    Generic template for converging two pointers.
    Assumes arr is sorted.
    """
    left, right = 0, len(arr) - 1

    while left < right:
        current = arr[left] + arr[right]  # or other condition

        if current == target:
            return [left, right]  # found answer
        elif current < target:
            left += 1   # need larger sum
        else:
            right -= 1  # need smaller sum

    return []  # not found


def three_sum(nums, target=0):
    """
    Find all unique triplets that sum to target.
    """
    nums.sort()
    result = []

    for i in range(len(nums) - 2):
        # Skip duplicates for first element
        if i > 0 and nums[i] == nums[i-1]:
            continue

        left, right = i + 1, len(nums) - 1

        while left < right:
            total = nums[i] + nums[left] + nums[right]

            if total == target:
                result.append([nums[i], nums[left], nums[right]])
                # Skip duplicates
                while left < right and nums[left] == nums[left + 1]:
                    left += 1
                while left < right and nums[right] == nums[right - 1]:
                    right -= 1
                left += 1
                right -= 1
            elif total < target:
                left += 1
            else:
                right -= 1

    return result
```

## Common Variations

1. **Two Sum II** - Find pair with exact sum
2. **3Sum / 4Sum** - Nested loops with two pointers
3. **Container With Most Water** - Maximize area
4. **Trapping Rain Water** - Calculate trapped water
5. **Valid Palindrome** - Check characters from both ends

## Example Problems

| Problem | Difficulty | Key Insight |
|---------|------------|-------------|
| [Two Sum II](https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/) | Easy | Basic template |
| [3Sum](https://leetcode.com/problems/3sum/) | Medium | Fix one, two-pointer rest |
| [Container With Most Water](https://leetcode.com/problems/container-with-most-water/) | Medium | Move the shorter line |
| [Trapping Rain Water](https://leetcode.com/problems/trapping-rain-water/) | Hard | Track left_max, right_max |

## Common Mistakes & Pitfalls

### 1. Forgetting array must be sorted
**Mistake**: Using converging pointers on unsorted array
**Why it fails**: The logic "move left if sum too small" only works if smaller values are on left
**Fix**: Sort first, or use hash map if order matters

### 2. Incorrect pointer movement
**Mistake**: Moving wrong pointer or both at once
**Why it fails**: You lose potential solutions
**Fix**: Think carefully: "If current answer is too small, what makes it bigger?"

### 3. Off-by-one in while condition
**Mistake**: Using `left <= right` when looking for pairs
**Why it fails**: Same element used twice
**Fix**: Use `left < right` for distinct pairs

### 4. Not handling duplicates in 3Sum
**Mistake**: Returning duplicate triplets
**Why it fails**: Multiple same values at different indices
**Fix**: Skip duplicates with while loops after finding answer

### 5. Returning indices vs values
**Mistake**: Confusing what to return
**Why it fails**: Some problems want indices, others want values
**Fix**: Read problem carefully; if sorted, indices change

## Related Patterns

- **Fast & Slow Pointers**: For cycle detection, different movement speeds
- **Sliding Window**: For contiguous subarrays
- **Binary Search**: When you need O(log n) lookup in sorted array
