# Design Document

## Overview

The LeetCode Local Extension is a VS Code extension that provides an offline coding practice environment. The architecture follows a modular design with clear separation between the extension host (Node.js backend), webview UI (frontend), and code execution layer. The system is designed to be extensible, allowing community contributions of new problems through a simple JSON-based format.

### Key Design Principles

1. **Offline-First**: All functionality works without internet connectivity
2. **Resource Safety**: Code execution is isolated with strict memory and time limits
3. **Extensibility**: Simple JSON schema for community problem contributions
4. **Clean UI**: Minimal, LeetCode-inspired interface using webview technology
5. **Cross-Platform**: Support for Windows, macOS, and Linux

### UI Mockup

```
┌──────────────────────────────────────────────────────────────────────────────────────────────┐
│ Activity Bar │ Problem Panel                                                                 │
├──────────────┼───────────────────────────────────────────────────────────────────────────────┤
│              │                                                                                │
│  📁 Files    │  1. Two Sum                                                         [Easy]     │
│  🔍 Search   │  ← → Problem List                                                              │
│  🔀 Git      │  ──────────────────────────────────────────────────────────────────────────   │
│  🐛 Debug    │                                                                                │
│              │  ┌──────────────────────────────────┬────────────────────────────────────┐   │
│  💻 LeetCode │  │ DESCRIPTION                      │ CODE                               │   │
│     ^^^^     │  │                                  │                                    │   │
│   (NEW!)     │  │ Given an array of integers nums  │ Language: [Python ▼] [Java] [C++] │   │
│              │  │ and an integer target, return    │                                    │   │
│              │  │ indices of the two numbers such  │ class Solution:                    │   │
│              │  │ that they add up to target.      │     def twoSum(self,              │   │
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
│              │                                                                                │
└──────────────┴────────────────────────────────────────────────────────────────────────────────┘

Command Palette (Cmd/Ctrl+P):
┌─────────────────────────────────────────────────────────────┐
│ > LeetCode: Search Problem                                  │
├─────────────────────────────────────────────────────────────┤
│ 🟢 1. Two Sum                                    [Easy]      │
│ 🟡 2. Add Two Numbers                            [Medium]    │
│ 🟢 3. Valid Parentheses                          [Easy]      │
└─────────────────────────────────────────────────────────────┘
```

## Architecture

### High-Level Architecture Diagram

```mermaid
graph TB
    subgraph "VS Code Extension Host"
        A[Extension Entry Point] --> B[Problem Manager]
        A --> C[Language Detector]
        A --> D[Webview Provider]
        A --> E[Command Handler]
        
        B --> F[Problem Loader]
        F --> G[JSON Schema Validator]
        
        D --> H[Webview Panel]
        
        E --> I[Quick Pick Provider]
    end
    
    subgraph "Code Execution Layer"
        J[Code Runner] --> K[Python Executor]
        J --> L[Java Executor]
        J --> M[C++ Executor]
        
        K --> N[Process Manager]
        L --> N
        M --> N
        
        N --> O[Resource Monitor]
    end
    
    subgraph "Webview UI"
        H --> P[Problem View Component]
        H --> Q[Code Editor Component]
        H --> R[Test Results Component]
        
        P --> S[Description Renderer]
        Q --> T[Language Selector]
        Q --> U[Code Input Area]
        R --> V[Test Case Tabs]
    end
    
    subgraph "File System"
        W[problems/*.json]
        X[guides/*.md]
        Y[User Workspace]
    end
    
    F -.-> W
    C -.-> X
    B --> J
    H <--> A
    
    style A fill:#4CAF50
    style J fill:#FF9800
    style H fill:#2196F3
```

### Component Interaction Flow

```mermaid
sequenceDiagram
    participant U as User
    participant AB as Activity Bar
    participant WV as Webview Panel
    participant PM as Problem Manager
    participant CR as Code Runner
    participant FS as File System
    
    U->>AB: Click LeetCode Icon
    AB->>WV: Create/Show Webview
    WV->>PM: Request Current Problem
    PM->>FS: Load Problem JSON
    FS-->>PM: Problem Data
    PM-->>WV: Problem Data
    WV-->>U: Display Problem UI
    
    U->>WV: Select Language
    WV->>WV: Load Template
    WV-->>U: Show Code Template
    
    U->>WV: Write Code
    U->>WV: Click "Run Code"
    WV->>CR: Execute Code Request
    CR->>CR: Spawn Isolated Process
    CR->>CR: Monitor Resources
    CR-->>WV: Execution Results
    WV-->>U: Display Test Results
```

## Components and Interfaces

### 1. Extension Entry Point (`extension.ts`)

**Responsibility**: Initialize the extension, register commands, and coordinate between components

**Interface**:
```typescript
export function activate(context: vscode.ExtensionContext): void
export function deactivate(): void
```

**Key Operations**:
- Register activity bar view provider
- Register command palette commands
- Initialize problem manager
- Detect language runtimes on activation
- Set up event listeners

### 2. Problem Manager (`problemManager.ts`)

**Responsibility**: Load, validate, and manage problem data

**Interface**:
```typescript
class ProblemManager {
  constructor(problemsPath: string)
  
  loadProblems(): Promise<Problem[]>
  getProblem(id: string): Problem | undefined
  validateProblem(problemData: any): boolean
  getAllProblems(): Problem[]
  searchProblems(query: string): Problem[]
}

interface Problem {
  id: string
  title: string
  difficulty: 'Easy' | 'Medium' | 'Hard'
  description: string
  examples: Example[]
  constraints: string[]
  testCases: TestCase[]
  templates: {
    python: string
    java: string
    cpp: string
  }
}

interface Example {
  input: string
  output: string
  explanation?: string
}

interface TestCase {
  input: any
  expectedOutput: any
  hidden?: boolean
}
```

**Key Operations**:
- Scan `problems/` directory for JSON files
- Validate each problem against JSON schema
- Cache loaded problems in memory
- Provide search/filter capabilities

### 3. Language Detector (`languageDetector.ts`)

**Responsibility**: Detect installed language runtimes and provide setup guidance

**Interface**:
```typescript
class LanguageDetector {
  detectPython(): Promise<RuntimeInfo>
  detectJava(): Promise<RuntimeInfo>
  detectCpp(): Promise<RuntimeInfo>
  getAllRuntimes(): Promise<Map<Language, RuntimeInfo>>
  showSetupGuide(language: Language): void
}

interface RuntimeInfo {
  installed: boolean
  version?: string
  path?: string
  error?: string
}

enum Language {
  Python = 'python',
  Java = 'java',
  Cpp = 'cpp'
}
```

**Key Operations**:
- Execute version check commands (`python --version`, etc.)
- Parse version output
- Cache detection results
- Open setup guide markdown files when requested

### 4. Code Runner (`codeRunner.ts`)

**Responsibility**: Execute user code with resource limits and return results

**Interface**:
```typescript
class CodeRunner {
  constructor(resourceLimits: ResourceLimits)
  
  execute(request: ExecutionRequest): Promise<ExecutionResult>
  private executePython(code: string, testCase: TestCase): Promise<TestResult>
  private executeJava(code: string, testCase: TestCase): Promise<TestResult>
  private executeCpp(code: string, testCase: TestCase): Promise<TestResult>
}

interface ExecutionRequest {
  language: Language
  code: string
  testCases: TestCase[]
  problemId: string
}

interface ExecutionResult {
  testResults: TestResult[]
  totalPassed: number
  totalFailed: number
  overallStatus: 'passed' | 'failed' | 'error'
}

interface TestResult {
  passed: boolean
  input: any
  expectedOutput: any
  actualOutput: any
  runtime: number
  memory: number
  error?: string
  status: 'passed' | 'failed' | 'error' | 'tle' | 'mle'
}

interface ResourceLimits {
  maxMemoryMB: number  // 256
  maxTimeSeconds: number  // 5
}
```

**Key Operations**:
- Spawn child process for code execution
- Monitor memory usage using platform-specific tools
- Implement timeout mechanism
- Parse execution output
- Handle compilation (Java, C++)
- Clean up temporary files

### 5. Webview Provider (`webviewProvider.ts`)

**Responsibility**: Manage webview lifecycle and communication with UI

**Interface**:
```typescript
class LeetCodeViewProvider implements vscode.WebviewViewProvider {
  resolveWebviewView(
    webviewView: vscode.WebviewView,
    context: vscode.WebviewViewResolveContext,
    token: vscode.CancellationToken
  ): void
  
  private handleMessage(message: WebviewMessage): void
  private sendMessage(message: WebviewMessage): void
  private getHtmlContent(): string
}

interface WebviewMessage {
  command: 'loadProblem' | 'runCode' | 'submitCode' | 'resetCode' | 
           'changeLanguage' | 'navigateProblem'
  data?: any
}
```

**Key Operations**:
- Create and configure webview
- Load HTML/CSS/JS for UI
- Handle bidirectional messaging
- Manage webview state persistence
- Inject problem data into UI

### 6. Command Handler (`commandHandler.ts`)

**Responsibility**: Handle VS Code command palette commands

**Interface**:
```typescript
class CommandHandler {
  registerCommands(context: vscode.ExtensionContext): void
  
  private searchProblem(): Promise<void>
  private openProblemList(): Promise<void>
  private resetProgress(): Promise<void>
}
```

**Key Operations**:
- Register command palette entries
- Show quick pick menu for problem search
- Handle problem selection
- Communicate with webview provider

## Data Models

### Problem JSON Schema

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "required": ["id", "title", "difficulty", "description", "examples", "constraints", "testCases", "templates"],
  "properties": {
    "id": {
      "type": "string",
      "pattern": "^[a-z0-9-]+$"
    },
    "title": {
      "type": "string"
    },
    "difficulty": {
      "type": "string",
      "enum": ["Easy", "Medium", "Hard"]
    },
    "description": {
      "type": "string"
    },
    "examples": {
      "type": "array",
      "items": {
        "type": "object",
        "required": ["input", "output"],
        "properties": {
          "input": { "type": "string" },
          "output": { "type": "string" },
          "explanation": { "type": "string" }
        }
      }
    },
    "constraints": {
      "type": "array",
      "items": { "type": "string" }
    },
    "testCases": {
      "type": "array",
      "items": {
        "type": "object",
        "required": ["input", "expectedOutput"],
        "properties": {
          "input": {},
          "expectedOutput": {},
          "hidden": { "type": "boolean" }
        }
      }
    },
    "templates": {
      "type": "object",
      "required": ["python", "java", "cpp"],
      "properties": {
        "python": { "type": "string" },
        "java": { "type": "string" },
        "cpp": { "type": "string" }
      }
    }
  }
}
```

### Example Problem File (`two-sum.json`)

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

## Error Handling

### Error Categories

1. **Runtime Errors**: Errors during code execution
   - Syntax errors
   - Runtime exceptions
   - Compilation errors (Java, C++)

2. **Resource Limit Errors**:
   - Time Limit Exceeded (TLE)
   - Memory Limit Exceeded (MLE)

3. **System Errors**:
   - Missing language runtime
   - File system errors
   - Invalid problem JSON

4. **User Errors**:
   - Invalid code input
   - Missing required methods

### Error Handling Strategy

```typescript
class ErrorHandler {
  handleExecutionError(error: Error, context: ExecutionContext): ExecutionResult
  handleSystemError(error: Error): void
  handleValidationError(error: ValidationError): void
}

interface ExecutionContext {
  language: Language
  problemId: string
  testCaseIndex: number
}
```

**Error Display**:
- Execution errors: Show in test results panel with stack trace
- Resource limit errors: Display clear "TLE" or "MLE" message
- System errors: Show VS Code notification with action buttons
- Validation errors: Log to output channel, skip invalid problems

## Testing Strategy

### Unit Tests

**Target**: Individual components in isolation

**Tools**: Jest or Mocha

**Coverage**:
- Problem Manager: JSON loading, validation, search
- Language Detector: Runtime detection logic
- Code Runner: Execution logic (mocked child processes)
- Command Handler: Command registration and execution

**Example Test**:
```typescript
describe('ProblemManager', () => {
  it('should load valid problem JSON files', async () => {
    const manager = new ProblemManager('./test-problems');
    const problems = await manager.loadProblems();
    expect(problems.length).toBeGreaterThan(0);
  });
  
  it('should reject invalid problem JSON', () => {
    const manager = new ProblemManager('./test-problems');
    const invalid = { title: 'Test' }; // missing required fields
    expect(manager.validateProblem(invalid)).toBe(false);
  });
});
```

### Integration Tests

**Target**: Component interactions

**Coverage**:
- Extension activation flow
- Webview creation and messaging
- Problem loading and display
- Code execution end-to-end (with test fixtures)

**Example Test**:
```typescript
describe('Code Execution Flow', () => {
  it('should execute Python code and return results', async () => {
    const runner = new CodeRunner({ maxMemoryMB: 256, maxTimeSeconds: 5 });
    const result = await runner.execute({
      language: Language.Python,
      code: 'def twoSum(nums, target):\n    return [0, 1]',
      testCases: [{ input: { nums: [2, 7], target: 9 }, expectedOutput: [0, 1] }],
      problemId: 'two-sum'
    });
    expect(result.totalPassed).toBe(1);
  });
});
```

### Manual Testing Checklist

- [ ] Extension activates without errors
- [ ] Activity bar icon appears and opens webview
- [ ] Problem loads and displays correctly
- [ ] Language selector switches templates
- [ ] Code execution works for all three languages
- [ ] Resource limits trigger correctly (TLE/MLE)
- [ ] Test results display pass/fail status
- [ ] Command palette search works
- [ ] Missing runtime detection shows notification
- [ ] Setup guides open correctly
- [ ] Problem navigation works
- [ ] UI matches mockup design

## UI Implementation Details

### Webview Technology Stack

- **HTML5**: Structure
- **CSS3**: Styling (flexbox for layout)
- **Vanilla JavaScript**: Interactivity and VS Code API communication
- **VS Code Webview API**: Message passing

### CSS Design Tokens

```css
:root {
  --vscode-editor-background: #1e1e1e;
  --vscode-editor-foreground: #d4d4d4;
  --success-color: #4caf50;
  --error-color: #f44336;
  --warning-color: #ff9800;
  --easy-color: #00b8a3;
  --medium-color: #ffc01e;
  --hard-color: #ff375f;
  --border-color: #3e3e3e;
  --hover-color: #2a2a2a;
}
```

### Layout Structure

```html
<div class="container">
  <div class="header">
    <h1 class="problem-title"></h1>
    <span class="difficulty-badge"></span>
    <div class="navigation">
      <button class="nav-btn prev">←</button>
      <button class="nav-btn list">Problem List</button>
      <button class="nav-btn next">→</button>
    </div>
  </div>
  
  <div class="main-content">
    <div class="left-panel">
      <div class="description-section"></div>
    </div>
    
    <div class="right-panel">
      <div class="code-section">
        <div class="language-selector"></div>
        <textarea class="code-editor"></textarea>
        <div class="action-buttons">
          <button class="run-btn">▶ Run Code</button>
          <button class="submit-btn">✓ Submit</button>
          <button class="reset-btn">↻ Reset</button>
        </div>
      </div>
      
      <div class="results-section">
        <div class="test-tabs"></div>
        <div class="test-output"></div>
      </div>
    </div>
  </div>
</div>
```

### Message Protocol

**Extension → Webview**:
```typescript
{
  type: 'loadProblem',
  problem: Problem
}

{
  type: 'executionResult',
  result: ExecutionResult
}

{
  type: 'runtimeStatus',
  runtimes: Map<Language, RuntimeInfo>
}
```

**Webview → Extension**:
```typescript
{
  command: 'runCode',
  language: Language,
  code: string,
  problemId: string
}

{
  command: 'changeLanguage',
  language: Language
}

{
  command: 'navigateProblem',
  direction: 'prev' | 'next' | 'list'
}
```

## Platform-Specific Considerations

### Memory Monitoring

**Linux/macOS**:
- Use `/usr/bin/time -v` to get memory usage
- Parse `Maximum resident set size` field

**Windows**:
- Use PowerShell `Measure-Command` with `Get-Process`
- Monitor `WorkingSet64` property

### Process Execution

**Python**:
```bash
python3 -c "import solution; print(solution.twoSum([2,7], 9))"
```

**Java**:
```bash
javac Solution.java
java Solution
```

**C++**:
```bash
g++ -o solution solution.cpp
./solution
```

### Timeout Implementation

Use Node.js `child_process.spawn` with `timeout` option:
```typescript
const child = spawn(command, args, {
  timeout: 5000,
  killSignal: 'SIGKILL'
});
```

## Security Considerations

1. **Code Sandboxing**: Execute in isolated child processes
2. **File System Access**: Limit to temporary directories
3. **Network Access**: No network calls from user code
4. **Resource Limits**: Strict memory and time constraints
5. **Input Validation**: Sanitize all user inputs before execution

## Performance Optimization

1. **Problem Caching**: Load problems once, cache in memory
2. **Lazy Loading**: Load webview content on demand
3. **Debounced Execution**: Prevent rapid repeated code runs
4. **Efficient Messaging**: Batch webview updates
5. **Cleanup**: Remove temporary files after execution

## Extensibility Points

1. **New Languages**: Add executor classes implementing common interface
2. **Custom Themes**: CSS variables for easy theming
3. **Problem Packs**: Support for problem collections/categories
4. **Progress Tracking**: Future feature for solved problems
5. **Hints System**: Framework for adding hints to problems
