# Requirements Document

## Introduction

This document defines the requirements for a VS Code extension that provides a local, offline LeetCode-like coding practice environment. The extension enables users to solve algorithmic problems with immediate feedback through local code execution, supporting Python, Java, and C++ programming languages. The system aims to replicate the clean, minimal LeetCode user experience entirely within VS Code without requiring internet connectivity.

## UI Mockup

```
┌──────────────────────────────────────────────────────────────────────────────────────────────┐
│ Activity Bar │ Problem Panel                                                                 │
├──────────────┼───────────────────────────────────────────────────────────────────────────────┤
│              │                                                                               │
│  📁 Files    │  1. Two Sum                                                         [Easy]    │
│  🔍 Search   │  ← → Problem List                                                             │
│  🔀 Git      │  ──────────────────────────────────────────────────────────────────────────   │
│  🐛 Debug    │                                                                               │
│              │  ┌──────────────────────────────────┬────────────────────────────────────┐    │
│  💻 LeetCode │  │ DESCRIPTION                      │ CODE                               │    │
│     ^^^^     │  │                                  │                                    │   │
│   (NEW!)     │  │ Given an array of integers nums  │ Language: [Python ▼] [Java] [C++]  │   │
│              │  │ and an integer target, return    │                                    │   │
│              │  │ indices of the two numbers such  │ class Solution:                    │   │
│              │  │ that they add up to target.      │     def twoSum(self,               │   │
│              │  │                                  │         nums: List[int],           │   │
│              │  │ Example 1:                       │         target: int) ->            │   │
│              │  │   Input: nums = [2,7,11,15],     │             List[int]:             │   │
│              │  │          target = 9              │         # Write your code here     │   │
│              │  │   Output: [0,1]                  │         pass                       │   │
│              │  │   Explanation: Because           │                                    │   │
│              │  │   nums[0] + nums[1] == 9,        │                                    │   │
│              │  │   we return [0, 1]               │                                    │   │
│              │  │                                  │                                    │   │
│              │  │ Example 2:                       │                                    │   │
│              │  │   Input: nums = [3,2,4],         │                                    │   │
│              │  │          target = 6              │                                    │   │
│              │  │   Output: [1,2]                  │                                    │   │
│              │  │                                  │                                    │   │
│              │  │ Constraints:                     │                                    │   │
│              │  │   • 2 <= nums.length <= 10⁴      │                                    │   │
│              │  │   • -10⁹ <= nums[i] <= 10⁹       │                                    │   │
│              │  │   • -10⁹ <= target <= 10⁹        │                                    │   │
│              │  │   • Only one valid answer        │                                    │   │
│              │  │     exists                       │                                    │   │
│              │  │                                  │                                    │   │
│              │  │                                  │                                    │   │
│              │  │                                  │                                    │   │
│              │  │                                  │ [▶ Run Code]  [✓ Submit]  [↻ Reset]│   │
│              │  │                                  ├────────────────────────────────────┤   │
│              │  │                                  │ TEST RESULTS                       │   │
│              │  │                                  │                                    │   │
│              │  │                                  │ Case 1  Case 2  Case 3             │   │
│              │  │                                  │                                    │   │
│              │  │                                  │ Input:                             │   │
│              │  │                                  │   nums = [2,7,11,15]               │   │
│              │  │                                  │   target = 9                       │   │
│              │  │                                  │                                    │   │
│              │  │                                  │ ✓ Passed                           │   │
│              │  │                                  │                                    │   │
│              │  │                                  │ Expected: [0,1]                    │   │
│              │  │                                  │ Output:   [0,1]                    │   │
│              │  │                                  │                                    │   │
│              │  │                                  │ Runtime: 45ms                      │   │
│              │  │                                  │ Memory: 15.2MB                     │   │
│              │  └──────────────────────────────────┴────────────────────────────────────┘   │
│              │                                                                              │
└──────────────┴──────────────────────────────────────────────────────────────────────────────┘

Command Palette (Cmd/Ctrl+P):
┌─────────────────────────────────────────────────────────────┐
│ > LeetCode: Search Problem                                  │
├─────────────────────────────────────────────────────────────┤
│ 🟢 1. Two Sum                                    [Easy]      │
│ 🟡 2. Add Two Numbers                            [Medium]    │
│ 🟢 3. Valid Parentheses                          [Easy]      │
└─────────────────────────────────────────────────────────────┘
```

## Glossary

- **Extension**: The VS Code extension that provides the local LeetCode environment
- **Problem Panel**: The webview UI component displaying problem descriptions, test cases, and execution results
- **Code Runner**: The component responsible for executing user code with resource constraints
- **Language Runtime**: The installed compiler or interpreter (Python, Java, or C++) required to execute code
- **Test Case**: A pair of input data and expected output used to validate code correctness
- **Problem Database**: JSON files containing problem definitions, test cases, and metadata
- **Resource Limit**: Memory (256MB) and time constraints applied during code execution
- **Setup Guide**: Documentation explaining how to install language runtimes on different operating systems

## Requirements

### Requirement 1

**User Story:** As a developer, I want to access the coding practice environment from the VS Code activity bar, so that I can quickly open the problem panel without navigating through menus

#### Acceptance Criteria

1. THE Extension SHALL display a custom icon in the VS Code activity bar
2. WHEN the user clicks the activity bar icon, THE Extension SHALL open the Problem Panel in a webview
3. THE Extension SHALL maintain the Problem Panel state when the user switches between VS Code views
4. THE Problem Panel SHALL render with a clean, minimal UI matching LeetCode's aesthetic design

### Requirement 2

**User Story:** As a developer, I want to view problem descriptions with examples and constraints, so that I understand what I need to implement

#### Acceptance Criteria

1. THE Problem Panel SHALL display the problem title and difficulty level
2. THE Problem Panel SHALL render the problem description with formatted text and code examples
3. THE Problem Panel SHALL display all example test cases with input and output
4. THE Problem Panel SHALL show problem constraints in a clearly formatted section
5. THE Extension SHALL load problem data from JSON files in the problems directory

### Requirement 3

**User Story:** As a developer, I want to write code in Python, Java, or C++, so that I can practice in my preferred programming language

#### Acceptance Criteria

1. THE Problem Panel SHALL provide a language selector with options for Python, Java, and C++
2. WHEN the user selects a language, THE Problem Panel SHALL display the appropriate code template for that language
3. THE Problem Panel SHALL provide a code editor area with syntax highlighting for the selected language
4. THE Extension SHALL preserve the user's code when switching between problems
5. WHEN the user switches languages, THE Problem Panel SHALL load the corresponding template for the new language

### Requirement 4

**User Story:** As a developer, I want to execute my code locally with test cases, so that I can verify my solution works correctly without internet access

#### Acceptance Criteria

1. THE Problem Panel SHALL provide a "Run Code" button to execute the user's solution
2. WHEN the user clicks "Run Code", THE Code Runner SHALL execute the code against all test cases
3. THE Code Runner SHALL display execution results showing pass/fail status for each test case
4. THE Code Runner SHALL show the actual output and expected output for failed test cases
5. THE Code Runner SHALL display execution time for the code run
6. IF code execution fails with an error, THEN THE Code Runner SHALL display the error message and stack trace

### Requirement 5

**User Story:** As a developer, I want code execution to have resource limits, so that infinite loops or memory-intensive code don't crash my system

#### Acceptance Criteria

1. THE Code Runner SHALL terminate code execution if memory usage exceeds 256 megabytes
2. THE Code Runner SHALL terminate code execution if runtime exceeds 5 seconds
3. IF the Code Runner terminates execution due to memory limit, THEN THE Extension SHALL display "Memory Limit Exceeded" message
4. IF the Code Runner terminates execution due to time limit, THEN THE Extension SHALL display "Time Limit Exceeded" message
5. THE Code Runner SHALL execute user code in an isolated process separate from the Extension process

### Requirement 6

**User Story:** As a developer, I want the extension to detect if required language runtimes are installed, so that I know what I need to set up before coding

#### Acceptance Criteria

1. WHEN the Extension activates, THE Extension SHALL check for Python installation by executing "python --version"
2. WHEN the Extension activates, THE Extension SHALL check for Java installation by executing "java --version" and "javac --version"
3. WHEN the Extension activates, THE Extension SHALL check for C++ installation by executing "g++ --version"
4. THE Extension SHALL store the detection results for each language runtime
5. WHEN the user selects a language without an installed runtime, THEN THE Extension SHALL display a notification indicating the runtime is not detected

### Requirement 7

**User Story:** As a developer, I want to access installation guides for missing language runtimes, so that I can set up my environment correctly

#### Acceptance Criteria

1. WHEN the Extension detects a missing language runtime, THE Extension SHALL provide a "View Setup Guide" button in the notification
2. WHEN the user clicks "View Setup Guide", THE Extension SHALL open the appropriate setup guide in a new editor tab
3. THE Extension SHALL provide separate setup guides for Python, Java, and C++ in markdown format
4. THE setup guide SHALL include installation instructions for Windows, macOS, and Linux operating systems
5. THE setup guide SHALL include verification steps to confirm successful installation

### Requirement 8

**User Story:** As a developer, I want to practice with multiple coding problems, so that I can improve my algorithmic skills across different topics

#### Acceptance Criteria

1. THE Extension SHALL include at least 2 problems in the initial release
2. THE Extension SHALL store problems as JSON files in a problems directory
3. THE Problem Panel SHALL provide navigation controls to switch between problems
4. THE Extension SHALL display a problem list showing all available problems with their difficulty levels
5. WHEN the user selects a problem from the list, THE Problem Panel SHALL load and display that problem

### Requirement 11

**User Story:** As a developer, I want to quickly search for specific problems using a keyboard shortcut, so that I can efficiently navigate to any problem without browsing through lists

#### Acceptance Criteria

1. THE Extension SHALL register a command palette command for problem search
2. WHEN the user presses Cmd+P on macOS or Ctrl+P on Windows/Linux while focused on the Extension, THE Extension SHALL open a quick pick menu
3. THE quick pick menu SHALL display all available problems with their titles and difficulty levels
4. THE quick pick menu SHALL support fuzzy search filtering as the user types
5. WHEN the user selects a problem from the quick pick menu, THE Problem Panel SHALL load and display that problem

### Requirement 9

**User Story:** As an open source contributor, I want to add new problems to the extension, so that the community can expand the problem set

#### Acceptance Criteria

1. THE Extension SHALL define a JSON schema for problem definitions including title, description, examples, constraints, and test cases
2. THE Extension SHALL document the problem contribution process in a CONTRIBUTING.md file
3. THE Extension SHALL automatically load any valid JSON problem files placed in the problems directory
4. THE Extension SHALL validate problem JSON files against the schema when loading
5. IF a problem file is invalid, THEN THE Extension SHALL log an error message and skip that problem

### Requirement 10

**User Story:** As a developer, I want to see my code execution results in a clear format, so that I can quickly identify which test cases passed or failed

#### Acceptance Criteria

1. THE Problem Panel SHALL display test results in a tabbed interface with "Testcase", "Test Result", and output sections
2. THE Problem Panel SHALL show a green checkmark icon for passed test cases
3. THE Problem Panel SHALL show a red X icon for failed test cases
4. THE Problem Panel SHALL display the input, expected output, and actual output for each test case
5. THE Problem Panel SHALL show a summary indicating the number of passed test cases out of total test cases
