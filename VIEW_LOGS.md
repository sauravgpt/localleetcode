# How to View Execution Logs

## Open Developer Tools

1. Press `Cmd+Shift+P` (Mac) or `Ctrl+Shift+P` (Windows/Linux)
2. Type: **"Developer: Toggle Developer Tools"**
3. Press Enter

## View Console Logs

1. Click on the **"Console"** tab in the Developer Tools
2. Clear previous logs by clicking the 🚫 icon
3. Run your code by clicking "Run Code"
4. Watch the logs appear in real-time

## What to Look For

### Java Execution Logs

When you run Java code, you should see:

```
[Java] Creating wrapper with signature: {methodName: "plusOne", returnType: "int[]", parameters: [...]}
[Java] Test case input: {digits: [1, 2, 3]}
[Java] Processing param: digits, type: int[], value: [1, 2, 3]
```

### Common Issues

#### Issue 1: Parameter name mismatch
```
[Java] Processing param: nums, type: int[], value: undefined
[Java] ERROR: No value found for parameter "nums" in input: {digits: [1,2,3]}
```
**Solution:** The template parameter name doesn't match the test case input key.

#### Issue 2: Type mismatch
```
[Java] Processing param: digits, type: List<Integer>, value: [1, 2, 3]
```
**Solution:** The signature extraction got the wrong type.

#### Issue 3: Compilation error
```
Error: /path/to/Wrapper.java:20: error: method plusOne in class Solution cannot be applied to given types
```
**Solution:** The generated parameter doesn't match the method signature.

## Debugging Steps

1. **Check the signature extraction:**
   - Look for `[Java] Creating wrapper with signature:`
   - Verify `methodName`, `returnType`, and `parameters` are correct

2. **Check the input parsing:**
   - Look for `[Java] Test case input:`
   - Verify the input structure matches expectations

3. **Check parameter processing:**
   - Look for `[Java] Processing param:` for each parameter
   - Verify each parameter has a value (not `undefined`)

4. **Check the generated code:**
   - The wrapper code is logged (first 300 chars)
   - Look for syntax errors or type mismatches

## Example: Successful Execution

```
[WebviewProvider] _handleRunCode called with data: {code: "...", language: "java"}
[WebviewProvider] Created execution request: {problemId: "plus-one", language: "java", testCaseCount: 5}
[CodeRunner] Starting execution: {language: "java", problemId: "plus-one", testCaseCount: 5}
[CodeRunner] Executing test case 1/5: {input: {digits: [1,2,3]}, expectedOutput: [1,2,4]}
[CodeRunner] Extracted signature: {methodName: "plusOne", returnType: "int[]", parameters: [{name: "digits", type: "int[]"}]}
[Java] Creating wrapper with signature: {methodName: "plusOne", returnType: "int[]", parameters: [{name: "digits", type: "int[]"}]}
[Java] Test case input: {digits: [1, 2, 3]}
[Java] Processing param: digits, type: int[], value: [1, 2, 3]
[Java] Compilation successful
[Java] Execution result: {exitCode: 0, stdout: "[1,2,4]\n", stderr: ""}
[Java] Parsed output: [1, 2, 4]
[Compare] Comparing outputs: {actual: [1,2,4], expected: [1,2,4], isEqual: true}
[CodeRunner] Test case 1 result: {passed: true, actualOutput: [1,2,4]}
```

## Tips

- Use the **filter box** in the Console to search for specific tags like `[Java]` or `[Error]`
- Click the **▶** arrow next to objects to expand and see their full contents
- Right-click on logs and select **"Save as..."** to export logs for debugging
- Use `Cmd+K` (Mac) or `Ctrl+L` (Windows/Linux) to clear the console

## Still Having Issues?

If you see errors, copy the relevant logs and we can debug together!
