# Recursive Tree DFS (Pre/In/Post Order)

## Core Concept

Tree traversal using recursion follows a natural divide-and-conquer approach. Visit a node, then recursively visit its children. The order of operations determines traversal type.

**Key insight**: Every tree problem can be thought of as: "What do I do at this node?" + "What do I get from my children?"

## When to Use

**Keywords to spot:**
- "Binary tree", "BST"
- "Path sum", "depth", "height"
- "Validate", "balanced", "symmetric"
- "Serialize/deserialize"
- Any tree property computation

**Constraints that suggest this pattern:**
- Tree structure (nodes with children)
- Need to visit all nodes or find specific node
- Property depends on subtree properties

## Time/Space Complexity

- **Time**: O(n) - visit each node once
- **Space**: O(h) - recursion stack, where h = height (O(log n) balanced, O(n) worst)

## Code Template

```python
class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


# Basic Traversals
def preorder(root):
    """Root -> Left -> Right"""
    if not root:
        return []
    return [root.val] + preorder(root.left) + preorder(root.right)


def inorder(root):
    """Left -> Root -> Right (BST gives sorted order)"""
    if not root:
        return []
    return inorder(root.left) + [root.val] + inorder(root.right)


def postorder(root):
    """Left -> Right -> Root (process children before parent)"""
    if not root:
        return []
    return postorder(root.left) + postorder(root.right) + [root.val]


# Common Pattern: Bottom-up (postorder style)
def max_depth(root):
    """
    Height of tree. Get children's heights, add 1.
    """
    if not root:
        return 0
    left_depth = max_depth(root.left)
    right_depth = max_depth(root.right)
    return max(left_depth, right_depth) + 1


# Common Pattern: Top-down (preorder style)
def has_path_sum(root, target_sum):
    """
    Pass remaining sum down the tree.
    """
    if not root:
        return False

    target_sum -= root.val

    # Leaf node check
    if not root.left and not root.right:
        return target_sum == 0

    return has_path_sum(root.left, target_sum) or \
           has_path_sum(root.right, target_sum)


# Common Pattern: Return multiple values
def is_balanced(root):
    """
    Return (is_balanced, height) from each subtree.
    """
    def dfs(node):
        if not node:
            return True, 0

        left_bal, left_h = dfs(node.left)
        right_bal, right_h = dfs(node.right)

        balanced = left_bal and right_bal and abs(left_h - right_h) <= 1
        height = max(left_h, right_h) + 1

        return balanced, height

    return dfs(root)[0]


# Common Pattern: Global variable for accumulation
def diameter_of_tree(root):
    """
    Longest path (number of edges). Track max across all nodes.
    """
    max_diameter = 0

    def dfs(node):
        nonlocal max_diameter
        if not node:
            return 0

        left_h = dfs(node.left)
        right_h = dfs(node.right)

        # Path through this node
        max_diameter = max(max_diameter, left_h + right_h)

        # Return height for parent's calculation
        return max(left_h, right_h) + 1

    dfs(root)
    return max_diameter


# BST Validation
def is_valid_bst(root):
    """
    Each node must be within (min, max) range.
    """
    def dfs(node, min_val, max_val):
        if not node:
            return True

        if node.val <= min_val or node.val >= max_val:
            return False

        return dfs(node.left, min_val, node.val) and \
               dfs(node.right, node.val, max_val)

    return dfs(root, float('-inf'), float('inf'))
```

## Common Variations

1. **Preorder**: Process node first (good for copying tree)
2. **Inorder**: Process node between children (BST sorted order)
3. **Postorder**: Process children first (good for deletion, height)
4. **Top-down**: Pass information from parent to children
5. **Bottom-up**: Gather information from children to parent

## Example Problems

| Problem | Difficulty | Key Insight |
|---------|------------|-------------|
| [Maximum Depth](https://leetcode.com/problems/maximum-depth-of-binary-tree/) | Easy | Bottom-up, max of children + 1 |
| [Path Sum](https://leetcode.com/problems/path-sum/) | Easy | Top-down, subtract as you go |
| [Balanced Binary Tree](https://leetcode.com/problems/balanced-binary-tree/) | Easy | Return (balanced, height) tuple |
| [Diameter of Tree](https://leetcode.com/problems/diameter-of-binary-tree/) | Easy | Global max, path through node |
| [Validate BST](https://leetcode.com/problems/validate-binary-search-tree/) | Medium | Pass valid range down |

## Common Mistakes & Pitfalls

### 1. Forgetting base case
**Mistake**: Not handling `if not root: return ...`
**Why it fails**: Crashes on empty tree or reaching leaf's children
**Fix**: Always start with null check, return appropriate default

### 2. Wrong return value for null
**Mistake**: Returning wrong value for empty node
**Why it fails**: Affects parent's calculation
**Fix**:
- Height/depth: return 0 (or -1 depending on definition)
- Count: return 0
- Boolean: depends on problem (often True for vacuous truth)

### 3. Confusing depth vs height
**Mistake**: Not knowing which one you're calculating
**Why it fails**: Off-by-one errors
**Fix**:
- Depth: distance from root (root has depth 0)
- Height: distance to furthest leaf (leaf has height 0)

### 4. Not handling single child
**Mistake**: Assuming both children exist
**Why it fails**: NullPointerException or wrong calculation
**Fix**: Always check `if node.left` and `if node.right`

### 5. BST validation with equals
**Mistake**: Allowing node.val == parent.val
**Why it fails**: BST requires strict inequality (usually)
**Fix**: Use `<` and `>` not `<=` and `>=` unless problem specifies

### 6. Diameter counting nodes vs edges
**Mistake**: Confusing if diameter is number of nodes or edges
**Why it fails**: Off-by-one
**Fix**: Edges = nodes - 1 on a path. Read problem carefully.

## Pattern Recognition Tips

**"Maximum/minimum depth/height"** → Bottom-up recursion
**"Path from root to..."** → Top-down, passing accumulated value
**"Property of whole tree"** → Often need global variable or return multiple values
**"BST property"** → Usually involves passing valid range
**"Symmetric/Same tree"** → Compare two nodes at same position

## Thinking Framework

For any tree problem, ask:
1. What do I return from each node?
2. What do I need from my children?
3. What do I compute at this node?
4. Is this top-down (info from parent) or bottom-up (info from children)?

## Related Patterns

- **Level Order (BFS)**: Process level by level
- **Iterative with Stack**: Same traversals without recursion
- **Morris Traversal**: O(1) space traversal
