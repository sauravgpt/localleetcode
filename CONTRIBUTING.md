# Contributing to LeetCode Local Extension

Thank you for your interest in contributing to the LeetCode Local Extension! This guide will help you add new coding problems to expand the problem set available to users.

## Table of Contents

- [Adding New Problems](#adding-new-problems)
- [Problem JSON Schema](#problem-json-schema)
- [Difficulty Classification Guidelines](#difficulty-classification-guidelines)
- [Code Templates](#code-templates)
- [Testing New Problems](#testing-new-problems)
- [Submission Guidelines](#submission-guidelines)

## Adding New Problems

To add a new problem to the extension:

1. **Create a JSON file** in the `problems/` directory
2. **Name the file** using kebab-case matching the problem ID (e.g., `two-sum.json`, `valid-parentheses.json`)
3. **Follow the JSON schema** defined below
4. **Test your problem** locally before submitting
5. **Submit a pull request** with your new problem file

## Problem JSON Schema

Each problem must be defined as a JSON file with the following structure:

### Required Fields

| Field | Type | Description |
|-------|------|-------------|
| `id` | string | Unique identifier in kebab-case (e.g., "two-sum") |
| `title` | string | Display name of the problem (e.g., "Two Sum") |
| `difficulty` | string | Must be "Easy", "Medium", or "Hard" |
| `description` | string | Full problem description with formatting |
| `examples` | array | Array of example test cases with explanations |
| `constraints` | array | Array of constraint strings |
| `testCases` | array | Array of test case objects for validation |
| `templates` | object | Code templates for Python, Java, and C++ |

### Schema Definition

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "required": ["id", "title", "difficulty", "description", "examples", "constraints", "testCases", "templates"],
  "properties": {
    "id": {
      "type": "string",
      "pattern": "^[a-z0-9-]+$",
      "description": "Unique identifier using lowercase letters, numbers, and hyphens"
    },
    "title": {
      "type": "string",
      "description": "Human-readable problem title"
    },
    "difficulty": {
      "type": "string",
      "enum": ["Easy", "Medium", "Hard"],
      "description": "Problem difficulty level"
    },
    "description": {
      "type": "string",
      "description": "Full problem description with newlines (\\n) for formatting"
    },
    "examples": {
      "type": "array",
      "minItems": 1,
      "items": {
        "type": "object",
        "required": ["input", "output"],
        "properties": {
          "input": {
            "type": "string",
            "description": "Example input as a string"
          },
          "output": {
            "type": "string",
            "description": "Example output as a string"
          },
          "explanation": {
            "type": "string",
            "description": "Optional explanation of the example"
          }
        }
      }
    },
    "constraints": {
      "type": "array",
      "minItems": 1,
      "items": {
        "type": "string",
        "description": "Individual constraint statement"
      }
    },
    "testCases": {
      "type": "array",
      "minItems": 3,
      "items": {
        "type": "object",
        "required": ["input", "expectedOutput"],
        "properties": {
          "input": {
            "description": "Test case input (can be any valid JSON type)"
          },
          "expectedOutput": {
            "description": "Expected output (can be any valid JSON type)"
          },
          "hidden": {
            "type": "boolean",
            "description": "Optional flag to hide test case from user (default: false)"
          }
        }
      }
    },
    "templates": {
      "type": "object",
      "required": ["python", "java", "cpp"],
      "properties": {
        "python": {
          "type": "string",
          "description": "Python code template"
        },
        "java": {
          "type": "string",
          "description": "Java code template"
        },
        "cpp": {
          "type": "string",
          "description": "C++ code template"
        }
      }
    }
  }
}
```

### Complete Example

Here's a complete example of a problem JSON file (`two-sum.json`):

```json
{
  "id": "two-sum",
  "title": "Two Sum",
  "difficulty": "Easy",
  "description": "Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.\n\nYou may assume that each input would have exactly one solution, and you may not use the same element twice.\n\nYou can return the answer in any order.",
  "examples": [
    {
      "input": "nums = [2,7,11,15], target = 9",
      "output": "[0,1]",
      "explanation": "Because nums[0] + nums[1] == 9, we return [0, 1]."
    },
    {
      "input": "nums = [3,2,4], target = 6",
      "output": "[1,2]"
    }
  ],
  "constraints": [
    "2 <= nums.length <= 10⁴",
    "-10⁹ <= nums[i] <= 10⁹",
    "-10⁹ <= target <= 10⁹",
    "Only one valid answer exists"
  ],
  "testCases": [
    {
      "input": { "nums": [2, 7, 11, 15], "target": 9 },
      "expectedOutput": [0, 1]
    },
    {
      "input": { "nums": [3, 2, 4], "target": 6 },
      "expectedOutput": [1, 2]
    },
    {
      "input": { "nums": [3, 3], "target": 6 },
      "expectedOutput": [0, 1]
    }
  ],
  "templates": {
    "python": "class Solution:\n    def twoSum(self, nums: List[int], target: int) -> List[int]:\n        # Write your code here\n        pass",
    "java": "class Solution {\n    public int[] twoSum(int[] nums, int target) {\n        // Write your code here\n        return new int[]{};\n    }\n}",
    "cpp": "class Solution {\npublic:\n    vector<int> twoSum(vector<int>& nums, int target) {\n        // Write your code here\n        return {};\n    }\n};"
  }
}
```

## Difficulty Classification Guidelines

Use these guidelines to classify problem difficulty:

### Easy
- **Time Complexity**: O(n) or better with straightforward implementation
- **Concepts**: Basic data structures (arrays, strings, hash maps)
- **Patterns**: Simple iteration, two pointers, basic hash map usage
- **Examples**: Two Sum, Valid Parentheses, Palindrome Number
- **Typical Solve Time**: 10-20 minutes for experienced developers

### Medium
- **Time Complexity**: O(n log n) or O(n²) with optimization required
- **Concepts**: Trees, graphs, dynamic programming (basic), sorting algorithms
- **Patterns**: BFS/DFS, sliding window, binary search, backtracking
- **Examples**: Add Two Numbers, Longest Substring Without Repeating Characters
- **Typical Solve Time**: 20-40 minutes for experienced developers

### Hard
- **Time Complexity**: Complex optimization required, often O(n²) or better with advanced techniques
- **Concepts**: Advanced DP, graph algorithms, complex data structures (segment trees, tries)
- **Patterns**: Advanced backtracking, union-find, topological sort, advanced DP
- **Examples**: Median of Two Sorted Arrays, Regular Expression Matching
- **Typical Solve Time**: 40+ minutes for experienced developers

### Classification Checklist

When classifying a problem, consider:

- [ ] Number of algorithmic concepts required
- [ ] Complexity of optimal solution
- [ ] Number of edge cases to handle
- [ ] Whether multiple approaches exist
- [ ] Typical interview context (phone screen vs. onsite)

## Code Templates

### Template Guidelines

1. **Use standard class/method signatures** that match common coding interview patterns
2. **Include type hints** for Python (e.g., `List[int]`, `str`, `bool`)
3. **Add a comment placeholder** where users should write their code
4. **Return appropriate default values** (empty arrays, null, 0, etc.)
5. **Keep templates minimal** - only include the method signature, not helper methods

### Python Template Format

```python
class Solution:
    def methodName(self, param1: Type1, param2: Type2) -> ReturnType:
        # Write your code here
        pass
```

**Common Python Types**:
- `List[int]`, `List[str]`, `List[List[int]]`
- `str`, `int`, `bool`, `float`
- `Optional[TreeNode]`, `Optional[ListNode]`
- `Dict[str, int]`, `Set[int]`

### Java Template Format

```java
class Solution {
    public ReturnType methodName(Type1 param1, Type2 param2) {
        // Write your code here
        return defaultValue;
    }
}
```

**Common Java Types**:
- `int[]`, `String[]`, `int[][]`
- `String`, `int`, `boolean`, `double`
- `TreeNode`, `ListNode`
- `List<Integer>`, `Map<String, Integer>`, `Set<Integer>`

### C++ Template Format

```cpp
class Solution {
public:
    ReturnType methodName(Type1 param1, Type2 param2) {
        // Write your code here
        return defaultValue;
    }
};
```

**Common C++ Types**:
- `vector<int>`, `vector<string>`, `vector<vector<int>>`
- `string`, `int`, `bool`, `double`
- `TreeNode*`, `ListNode*`
- `unordered_map<string, int>`, `unordered_set<int>`

### Input/Output Handling

The extension automatically handles input/output serialization. Your templates should:

- **Accept parameters** as defined in the method signature
- **Return values** directly (no printing or input reading)
- **Match the test case structure** in the `input` and `expectedOutput` fields

Example test case structure:
```json
{
  "input": { "nums": [2, 7, 11, 15], "target": 9 },
  "expectedOutput": [0, 1]
}
```

The extension will call: `solution.twoSum([2, 7, 11, 15], 9)` and compare the result to `[0, 1]`.

## Testing New Problems

### Local Testing Steps

1. **Place your JSON file** in the `problems/` directory

2. **Validate JSON syntax** using a JSON validator or your IDE

3. **Launch the extension** in VS Code's Extension Development Host:
   ```bash
   # Press F5 in VS Code, or run:
   npm run compile
   code --extensionDevelopmentPath=.
   ```

4. **Open the LeetCode panel** from the activity bar

5. **Navigate to your problem** using the problem list or search

6. **Test each language template**:
   - Switch to Python and verify the template loads
   - Switch to Java and verify the template loads
   - Switch to C++ and verify the template loads

7. **Write a correct solution** and click "Run Code"
   - Verify all test cases pass
   - Check that runtime and memory are displayed
   - Confirm output matches expected output

8. **Test edge cases**:
   - Write an incorrect solution and verify it shows failures
   - Write an infinite loop to test Time Limit Exceeded (TLE)
   - Write memory-intensive code to test Memory Limit Exceeded (MLE)

9. **Verify the UI**:
   - Check that the description renders correctly
   - Verify examples display properly
   - Confirm constraints are readable
   - Test navigation to/from your problem

### Validation Checklist

Before submitting, ensure:

- [ ] JSON file is valid and follows the schema
- [ ] Problem ID is unique and uses kebab-case
- [ ] Difficulty classification is appropriate
- [ ] Description is clear and well-formatted
- [ ] At least 2 examples are provided
- [ ] At least 3 test cases are included
- [ ] Test cases cover edge cases (empty input, single element, negative numbers, etc.)
- [ ] All three language templates are provided
- [ ] Templates use correct syntax and type hints
- [ ] Templates match the test case input/output structure
- [ ] Problem loads without errors in the extension
- [ ] All test cases pass with a correct solution
- [ ] Incorrect solutions properly fail test cases

### Common Issues

**Problem doesn't appear in the list**:
- Check JSON syntax for errors
- Verify the file is in the `problems/` directory
- Ensure the file has a `.json` extension
- Reload the extension window

**Test cases fail with correct solution**:
- Verify input/output structure matches template parameters
- Check that expectedOutput type matches return type
- Ensure JSON types are correct (arrays vs. objects)

**Templates don't load**:
- Verify all three templates (python, java, cpp) are present
- Check for syntax errors in template code
- Ensure proper escaping of special characters (use `\n` for newlines)

## Submission Guidelines

### Pull Request Process

1. **Fork the repository** and create a new branch:
   ```bash
   git checkout -b add-problem-<problem-name>
   ```

2. **Add your problem file** to the `problems/` directory

3. **Test thoroughly** following the testing steps above

4. **Commit your changes**:
   ```bash
   git add problems/<your-problem>.json
   git commit -m "Add <Problem Title> problem"
   ```

5. **Push to your fork**:
   ```bash
   git push origin add-problem-<problem-name>
   ```

6. **Create a pull request** with:
   - Clear title: "Add [Problem Title] problem"
   - Description including difficulty and key concepts
   - Confirmation that you've tested all three languages

### PR Description Template

```markdown
## Problem Details
- **Title**: [Problem Title]
- **Difficulty**: [Easy/Medium/Hard]
- **Topics**: [e.g., Array, Hash Table, Two Pointers]

## Testing Checklist
- [ ] JSON validates against schema
- [ ] Problem loads in extension
- [ ] Python template works correctly
- [ ] Java template works correctly
- [ ] C++ template works correctly
- [ ] All test cases pass with correct solution
- [ ] Test cases fail with incorrect solution
- [ ] Edge cases are covered

## Additional Notes
[Any special considerations or notes about the problem]
```

### Code of Conduct

- Be respectful and constructive in discussions
- Ensure problems are appropriate for a coding practice environment
- Avoid duplicate problems (check existing problems first)
- Provide clear, unambiguous problem descriptions
- Test thoroughly before submitting

## Questions or Issues?

If you have questions about contributing or encounter issues:

1. Check existing issues in the GitHub repository
2. Review this contributing guide
3. Open a new issue with the "question" or "problem-submission" label

Thank you for contributing to the LeetCode Local Extension! Your contributions help developers improve their coding skills.
