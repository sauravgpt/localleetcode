# Debugging Guide

## Logs Added

I've added comprehensive logging throughout the code execution pipeline. Here's where to find the logs:

### 1. VS Code Developer Tools Console

Press `Cmd+Shift+P` (Mac) or `Ctrl+Shift+P` (Windows/Linux) and type:
- **"Developer: Toggle Developer Tools"**

This will open the Chrome DevTools where you can see all console logs.

### 2. Log Locations

The logs are prefixed with tags to help you trace the flow:

- **[WebviewProvider]** - Message handling and communication with webview
- **[CodeRunner]** - Main execution orchestration
- **[Python]** - Python-specific execution
- **[C++]** - C++ specific execution
- **[Java]** - Java-specific execution
- **[Compare]** - Output comparison logic
- **[Wrapper]** - Logs from the wrapper scripts (in stderr)

### 3. What to Look For

When you click "Run Code", you should see logs like:

```
[WebviewProvider] _handleRunCode called with data: {...}
[WebviewProvider] Created execution request: {...}
[CodeRunner] Starting execution: {...}
[CodeRunner] Executing test case 1/X: {...}
[C++] Starting C++ execution
[C++] Created wrapper code: ...
[C++] Compiling with g++...
[C++] Compilation result: {...}
[C++] Executing binary: ...
[C++] Execution result: {stdout: "...", stderr: "..."}
[C++] Parsing output, raw stdout: "..."
[C++] Parsed output: ...
[Compare] Comparing outputs: {...}
[CodeRunner] Test case 1 result: {...}
```

### 4. Common Issues to Check

1. **Empty stdout**: If `stdout` is empty, the C++ program isn't printing anything
2. **Compilation errors**: Check the `stderr` in compilation result
3. **Runtime errors**: Check the `stderr` in execution result
4. **Parsing issues**: Look at the "Parsing output" logs to see what's being parsed

### 5. Quick Test

1. Open the extension in VS Code (F5)
2. Open Developer Tools (Cmd+Shift+P → "Developer: Toggle Developer Tools")
3. Click on the "Console" tab
4. Load a problem and click "Run Code"
5. Watch the logs flow through

### 6. Wrapper Script Logs

The wrapper scripts now log to stderr, which you can see in the execution result logs. Look for lines starting with `[Wrapper]` in the stderr output.

## Next Steps

After running the code:

1. Check the Developer Console for the log sequence
2. Look for where the flow stops or where unexpected values appear
3. Pay special attention to:
   - What `stdout` contains (should be "true" or "false" for Valid Parentheses)
   - What `actualOutput` is after parsing
   - Whether the comparison is working correctly

## Example Expected Flow

For a successful test case:

```
[WebviewProvider] _handleRunCode called
[CodeRunner] Starting execution
[C++] Starting C++ execution
[C++] Compilation result: {exitCode: 0}
[C++] Execution result: {exitCode: 0, stdout: "true\n", stderr: "[Wrapper] ..."}
[C++] Parsing output, raw stdout: "true\n"
[C++] Trimmed stdout: "true"
[C++] Parsed as boolean true
[C++] Parsed output: true
[Compare] Comparing outputs: {actual: true, expected: true, isEqual: true}
[CodeRunner] Test case 1 result: {passed: true, actualOutput: true}
```

If you see `actualOutput: null`, check what `stdout` contains in the execution result.
