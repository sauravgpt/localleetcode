/**
 * Code Runner - Executes user code with resource limits
 */

import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import { spawn, ChildProcess } from 'child_process';
import {
    ExecutionRequest,
    ExecutionResult,
    TestResult,
    TestCase,
    Language,
    ResourceLimits
} from './types';

/**
 * Manages code execution with resource limits
 */
export class CodeRunner {
    private resourceLimits: ResourceLimits;
    private tempDir: string;

    /**
     * Creates a new CodeRunner
     * @param resourceLimits - Memory and time limits for execution
     */
    constructor(resourceLimits: ResourceLimits = { maxMemoryMB: 256, maxTimeSeconds: 5 }) {
        this.resourceLimits = resourceLimits;
        this.tempDir = path.join(os.tmpdir(), 'leetcode-local');
        this.ensureTempDir();
    }

    /**
     * Ensures the temporary directory exists
     */
    private ensureTempDir(): void {
        if (!fs.existsSync(this.tempDir)) {
            fs.mkdirSync(this.tempDir, { recursive: true });
        }
    }

    /**
     * Executes user code against all test cases
     * @param request - Execution request with code and test cases
     * @returns Promise resolving to execution results
     */
    async execute(request: ExecutionRequest): Promise<ExecutionResult> {
        console.log('[CodeRunner] Starting execution:', {
            language: request.language,
            problemId: request.problemId,
            testCaseCount: request.testCases.length,
            codeLength: request.code.length
        });

        const testResults: TestResult[] = [];
        let totalPassed = 0;
        let totalFailed = 0;

        // Execute code against each test case
        for (let i = 0; i < request.testCases.length; i++) {
            const testCase = request.testCases[i];
            console.log(`[CodeRunner] Executing test case ${i + 1}/${request.testCases.length}:`, {
                input: testCase.input,
                expectedOutput: testCase.expectedOutput
            });

            try {
                const result = await this.executeTestCase(
                    request.language,
                    request.code,
                    testCase,
                    request.problemId,
                    i
                );
                console.log(`[CodeRunner] Test case ${i + 1} result:`, {
                    passed: result.passed,
                    actualOutput: result.actualOutput,
                    runtime: result.runtime,
                    memory: result.memory,
                    status: result.status,
                    error: result.error
                });

                testResults.push(result);
                if (result.passed) {
                    totalPassed++;
                } else {
                    totalFailed++;
                }
            } catch (error) {
                console.error(`[CodeRunner] Test case ${i + 1} threw exception:`, error);
                // Handle unexpected errors
                const errorResult: TestResult = {
                    passed: false,
                    input: testCase.input,
                    expectedOutput: testCase.expectedOutput,
                    actualOutput: null,
                    runtime: 0,
                    memory: 0,
                    error: error instanceof Error ? error.message : 'Unknown error',
                    status: 'error'
                };
                testResults.push(errorResult);
                totalFailed++;
            }
        }

        const overallStatus = totalFailed === 0 ? 'passed' : 'failed';

        console.log('[CodeRunner] Execution complete:', {
            totalPassed,
            totalFailed,
            overallStatus
        });

        return {
            testResults,
            totalPassed,
            totalFailed,
            overallStatus
        };
    }

    /**
     * Extracts method signature information from code template
     */
    private extractMethodSignature(code: string, language: Language): {
        methodName: string;
        returnType: string;
        parameters: Array<{name: string; type: string}>;
    } {
        let methodName = 'solve';
        let returnType = 'void';
        let parameters: Array<{name: string; type: string}> = [];

        if (language === Language.Python) {
            // Match: def methodName(self, param1: Type1, param2: Type2) -> ReturnType:
            const match = code.match(/def\s+(\w+)\s*\([^)]*\)\s*->\s*([^:]+):/);
            if (match) {
                methodName = match[1];
                returnType = match[2].trim();
            }
            // Extract parameters
            const paramMatch = code.match(/def\s+\w+\s*\(self,\s*([^)]+)\)/);
            if (paramMatch) {
                const params = paramMatch[1].split(',');
                for (const param of params) {
                    const parts = param.trim().split(':');
                    if (parts.length === 2) {
                        parameters.push({
                            name: parts[0].trim(),
                            type: parts[1].trim()
                        });
                    }
                }
            }
        } else if (language === Language.Java) {
            // Match: public ReturnType methodName(Type1 param1, Type2 param2)
            // Handle generic types like List<String>
            const match = code.match(/public\s+([\w\[\]<>]+)\s+(\w+)\s*\(([^)]*)\)/);
            if (match) {
                returnType = match[1];
                methodName = match[2];
                const paramStr = match[3];
                if (paramStr.trim()) {
                    // Split by comma but be careful with generics
                    const params: string[] = [];
                    let current = '';
                    let depth = 0;
                    for (let i = 0; i < paramStr.length; i++) {
                        const char = paramStr[i];
                        if (char === '<') depth++;
                        if (char === '>') depth--;
                        if (char === ',' && depth === 0) {
                            params.push(current.trim());
                            current = '';
                        } else {
                            current += char;
                        }
                    }
                    if (current.trim()) params.push(current.trim());
                    
                    for (const param of params) {
                        // Match "Type name" or "Type<Generic> name"
                        const paramMatch = param.match(/([\w<>]+)\s+(\w+)/);
                        if (paramMatch) {
                            parameters.push({
                                type: paramMatch[1],
                                name: paramMatch[2]
                            });
                        }
                    }
                }
            }
        } else if (language === Language.Cpp) {
            // Match: ReturnType methodName(Type1 param1, Type2 param2)
            const match = code.match(/([\w<>]+)\s+(\w+)\s*\(([^)]*)\)/);
            if (match) {
                returnType = match[1];
                methodName = match[2];
                const paramStr = match[3];
                if (paramStr.trim()) {
                    const params = paramStr.split(',');
                    for (const param of params) {
                        // Handle references like "vector<int>& nums"
                        const cleaned = param.trim().replace(/&/g, '').replace(/const/g, '').trim();
                        const parts = cleaned.split(/\s+/);
                        if (parts.length >= 2) {
                            parameters.push({
                                type: parts[0],
                                name: parts[1]
                            });
                        }
                    }
                }
            }
        }

        console.log('[CodeRunner] Extracted signature:', { methodName, returnType, parameters });
        return { methodName, returnType, parameters };
    }

    /**
     * Executes code for a single test case
     * @param language - Programming language
     * @param code - User code
     * @param testCase - Test case to run
     * @param problemId - Problem identifier
     * @param testIndex - Test case index
     * @returns Promise resolving to test result
     */
    private async executeTestCase(
        language: Language,
        code: string,
        testCase: TestCase,
        problemId: string,
        testIndex: number
    ): Promise<TestResult> {
        // Extract method signature for dynamic wrapper generation
        const signature = this.extractMethodSignature(code, language);

        switch (language) {
            case Language.Python:
                return this.executePython(code, testCase, problemId, testIndex, signature);
            case Language.Java:
                return this.executeJava(code, testCase, problemId, testIndex, signature);
            case Language.Cpp:
                return this.executeCpp(code, testCase, problemId, testIndex, signature);
            default:
                throw new Error(`Unsupported language: ${language}`);
        }
    }

    /**
     * Spawns a child process with timeout and resource monitoring
     * @param command - Command to execute
     * @param args - Command arguments
     * @param options - Spawn options
     * @returns Promise resolving to execution output
     */
    protected async spawnProcess(
        command: string,
        args: string[],
        options: {
            timeout?: number;
            cwd?: string;
            input?: string;
            monitorMemory?: boolean;
        } = {}
    ): Promise<{
        stdout: string;
        stderr: string;
        exitCode: number | null;
        timedOut: boolean;
        runtime: number;
        memory: number;
        memoryExceeded: boolean;
    }> {
        const timeout = options.timeout || this.resourceLimits.maxTimeSeconds * 1000;
        const startTime = Date.now();
        const monitorMemory = options.monitorMemory !== false;

        return new Promise((resolve) => {
            let stdout = '';
            let stderr = '';
            let timedOut = false;
            let memoryExceeded = false;
            let peakMemory = 0;

            const child: ChildProcess = spawn(command, args, {
                cwd: options.cwd
            });

            // Set up timeout
            const timeoutId = setTimeout(() => {
                timedOut = true;
                child.kill('SIGKILL');
            }, timeout);

            // Set up memory monitoring
            let memoryMonitorInterval: NodeJS.Timeout | null = null;
            if (monitorMemory && child.pid) {
                memoryMonitorInterval = setInterval(async () => {
                    try {
                        const memory = await this.getProcessMemory(child.pid!);
                        peakMemory = Math.max(peakMemory, memory);
                        
                        // Check if memory limit exceeded
                        if (memory > this.resourceLimits.maxMemoryMB) {
                            memoryExceeded = true;
                            child.kill('SIGKILL');
                            if (memoryMonitorInterval) {
                                clearInterval(memoryMonitorInterval);
                            }
                        }
                    } catch (error) {
                        // Process might have ended, ignore errors
                    }
                }, 100); // Check every 100ms
            }

            // Collect stdout
            if (child.stdout) {
                child.stdout.on('data', (data) => {
                    stdout += data.toString();
                });
            }

            // Collect stderr
            if (child.stderr) {
                child.stderr.on('data', (data) => {
                    stderr += data.toString();
                });
            }

            // Send input if provided
            if (options.input && child.stdin) {
                child.stdin.write(options.input);
                child.stdin.end();
            }

            // Handle process completion
            child.on('close', (exitCode) => {
                clearTimeout(timeoutId);
                if (memoryMonitorInterval) {
                    clearInterval(memoryMonitorInterval);
                }
                const runtime = Date.now() - startTime;

                resolve({
                    stdout,
                    stderr,
                    exitCode,
                    timedOut,
                    runtime,
                    memory: peakMemory,
                    memoryExceeded
                });
            });

            // Handle process errors
            child.on('error', (error) => {
                clearTimeout(timeoutId);
                if (memoryMonitorInterval) {
                    clearInterval(memoryMonitorInterval);
                }
                const runtime = Date.now() - startTime;

                resolve({
                    stdout,
                    stderr: stderr + '\n' + error.message,
                    exitCode: -1,
                    timedOut,
                    runtime,
                    memory: peakMemory,
                    memoryExceeded
                });
            });
        });
    }

    /**
     * Gets memory usage of a process in MB
     * @param pid - Process ID
     * @returns Memory usage in MB
     */
    private async getProcessMemory(pid: number): Promise<number> {
        const platform = os.platform();

        try {
            if (platform === 'win32') {
                // Windows: Use PowerShell to get memory usage
                const result = await this.spawnProcess('powershell', [
                    '-Command',
                    `(Get-Process -Id ${pid}).WorkingSet64 / 1MB`
                ], { timeout: 1000, monitorMemory: false });
                
                const memoryMB = parseFloat(result.stdout.trim());
                return isNaN(memoryMB) ? 0 : memoryMB;
            } else {
                // Linux/macOS: Use ps command
                const result = await this.spawnProcess('ps', [
                    '-o', 'rss=',
                    '-p', pid.toString()
                ], { timeout: 1000, monitorMemory: false });
                
                // RSS is in KB, convert to MB
                const memoryKB = parseInt(result.stdout.trim());
                return isNaN(memoryKB) ? 0 : memoryKB / 1024;
            }
        } catch (error) {
            // If we can't get memory, return 0
            return 0;
        }
    }

    /**
     * Creates a temporary file with the given content
     * @param filename - Name of the file
     * @param content - File content
     * @returns Full path to the created file
     */
    protected createTempFile(filename: string, content: string): string {
        const filePath = path.join(this.tempDir, filename);
        fs.writeFileSync(filePath, content, 'utf-8');
        return filePath;
    }

    /**
     * Cleans up temporary files
     * @param filePaths - Array of file paths to delete
     */
    protected cleanupTempFiles(filePaths: string[]): void {
        for (const filePath of filePaths) {
            try {
                if (fs.existsSync(filePath)) {
                    fs.unlinkSync(filePath);
                }
            } catch (error) {
                console.error(`Failed to delete temp file ${filePath}:`, error);
            }
        }
    }

    /**
     * Executes Python code for a test case
     */
    private async executePython(
        code: string,
        testCase: TestCase,
        problemId: string,
        testIndex: number,
        signature: {methodName: string; returnType: string; parameters: Array<{name: string; type: string}>}
    ): Promise<TestResult> {
        console.log('[Python] Starting Python execution');
        const tempFiles: string[] = [];

        try {
            // Create wrapper script that imports the solution and runs the test
            const wrapperCode = this.createPythonWrapper(code, testCase, signature);
            console.log('[Python] Created wrapper code:', wrapperCode.substring(0, 200) + '...');
            
            const scriptPath = this.createTempFile(`${problemId}_${testIndex}.py`, wrapperCode);
            console.log('[Python] Created temp file:', scriptPath);
            tempFiles.push(scriptPath);

            // Execute Python script
            console.log('[Python] Spawning python3 process...');
            const result = await this.spawnProcess('python3', [scriptPath], {
                timeout: this.resourceLimits.maxTimeSeconds * 1000
            });
            console.log('[Python] Process completed:', {
                exitCode: result.exitCode,
                timedOut: result.timedOut,
                memoryExceeded: result.memoryExceeded,
                stdout: result.stdout,
                stderr: result.stderr,
                runtime: result.runtime,
                memory: result.memory
            });

            // Check for memory limit exceeded
            if (result.memoryExceeded) {
                return {
                    passed: false,
                    input: testCase.input,
                    expectedOutput: testCase.expectedOutput,
                    actualOutput: null,
                    runtime: result.runtime,
                    memory: result.memory,
                    error: 'Memory Limit Exceeded',
                    status: 'mle'
                };
            }

            // Check for timeout
            if (result.timedOut) {
                return {
                    passed: false,
                    input: testCase.input,
                    expectedOutput: testCase.expectedOutput,
                    actualOutput: null,
                    runtime: result.runtime,
                    memory: result.memory,
                    error: 'Time Limit Exceeded',
                    status: 'tle'
                };
            }

            // Check for execution errors
            if (result.exitCode !== 0) {
                return {
                    passed: false,
                    input: testCase.input,
                    expectedOutput: testCase.expectedOutput,
                    actualOutput: null,
                    runtime: result.runtime,
                    memory: result.memory,
                    error: this.parsePythonError(result.stderr),
                    status: 'error'
                };
            }

            // Parse output
            const actualOutput = this.parsePythonOutput(result.stdout);
            console.log('[Python] Parsed output:', actualOutput);
            
            const passed = this.compareOutputs(actualOutput, testCase.expectedOutput);
            console.log('[Python] Comparison result:', {
                passed,
                actualOutput,
                expectedOutput: testCase.expectedOutput
            });

            return {
                passed,
                input: testCase.input,
                expectedOutput: testCase.expectedOutput,
                actualOutput,
                runtime: result.runtime,
                memory: result.memory,
                status: passed ? 'passed' : 'failed'
            };
        } finally {
            console.log('[Python] Cleaning up temp files');
            this.cleanupTempFiles(tempFiles);
        }
    }

    /**
     * Creates a Python wrapper script that runs the user's solution
     * Uses the extracted method signature for reliable execution
     */
    private createPythonWrapper(
        code: string,
        testCase: TestCase,
        signature: {methodName: string; returnType: string; parameters: Array<{name: string; type: string}>}
    ): string {
        const inputJson = JSON.stringify(testCase.input);
        
        return `
import json
import sys
from typing import List, Optional

# User's solution code
${code}

# Test execution
try:
    solution = Solution()
    
    # Parse input JSON
    input_data = json.loads('''${inputJson}''')
    
    # Call method with unpacked arguments from JSON
    if isinstance(input_data, dict):
        result = solution.${signature.methodName}(**input_data)
    elif isinstance(input_data, list):
        result = solution.${signature.methodName}(*input_data)
    else:
        result = solution.${signature.methodName}(input_data)
    
    # Output result as JSON
    print(json.dumps(result))
    
except Exception as e:
    print(f"ERROR: {type(e).__name__}: {str(e)}", file=sys.stderr)
    import traceback
    traceback.print_exc(file=sys.stderr)
    sys.exit(1)
`;
    }

    /**
     * Parses Python execution output
     */
    private parsePythonOutput(stdout: string): any {
        console.log('[Python] Parsing output, raw stdout:', JSON.stringify(stdout));
        try {
            const trimmed = stdout.trim();
            console.log('[Python] Trimmed stdout:', JSON.stringify(trimmed));
            
            if (!trimmed) {
                console.log('[Python] Empty output, returning null');
                return null;
            }
            
            const parsed = JSON.parse(trimmed);
            console.log('[Python] Successfully parsed JSON:', parsed);
            return parsed;
        } catch (error) {
            console.log('[Python] JSON parse failed, returning raw output:', error);
            // If JSON parsing fails, return the raw output
            return stdout.trim();
        }
    }

    /**
     * Parses Python error messages
     */
    private parsePythonError(stderr: string): string {
        // Extract the most relevant error information
        const lines = stderr.split('\n').filter(line => line.trim());
        
        // Look for ERROR: prefix from our wrapper
        const errorLine = lines.find(line => line.startsWith('ERROR:'));
        if (errorLine) {
            return errorLine.replace('ERROR: ', '');
        }
        
        // Otherwise return the last few lines which usually contain the error
        return lines.slice(-3).join('\n');
    }

    /**
     * Executes Java code for a test case
     */
    private async executeJava(
        code: string,
        testCase: TestCase,
        _problemId: string,
        _testIndex: number,
        signature: {methodName: string; returnType: string; parameters: Array<{name: string; type: string}>}
    ): Promise<TestResult> {
        const tempFiles: string[] = [];

        try {
            // Create wrapper class that runs the solution
            const wrapperCode = this.createJavaWrapper(code, testCase, signature);
            const className = 'Wrapper';
            const javaFile = `${className}.java`;  // Must match the public class name
            const javaPath = this.createTempFile(javaFile, wrapperCode);
            tempFiles.push(javaPath);

            // Compile Java code
            const compileResult = await this.spawnProcess('javac', [javaPath], {
                cwd: this.tempDir,
                timeout: 10000 // 10 seconds for compilation
            });

            if (compileResult.exitCode !== 0) {
                return {
                    passed: false,
                    input: testCase.input,
                    expectedOutput: testCase.expectedOutput,
                    actualOutput: null,
                    runtime: 0,
                    memory: 0,
                    error: this.parseJavaCompileError(compileResult.stderr),
                    status: 'error'
                };
            }

            // Add compiled class files to cleanup
            const wrapperClassFile = path.join(this.tempDir, `${className}.class`);
            const solutionClassFile = path.join(this.tempDir, 'Solution.class');
            tempFiles.push(wrapperClassFile);
            tempFiles.push(solutionClassFile);

            // Execute Java code
            const result = await this.spawnProcess('java', ['-cp', this.tempDir, className], {
                timeout: this.resourceLimits.maxTimeSeconds * 1000
            });

            // Check for memory limit exceeded
            if (result.memoryExceeded) {
                return {
                    passed: false,
                    input: testCase.input,
                    expectedOutput: testCase.expectedOutput,
                    actualOutput: null,
                    runtime: result.runtime,
                    memory: result.memory,
                    error: 'Memory Limit Exceeded',
                    status: 'mle'
                };
            }

            // Check for timeout
            if (result.timedOut) {
                return {
                    passed: false,
                    input: testCase.input,
                    expectedOutput: testCase.expectedOutput,
                    actualOutput: null,
                    runtime: result.runtime,
                    memory: result.memory,
                    error: 'Time Limit Exceeded',
                    status: 'tle'
                };
            }

            // Check for execution errors
            if (result.exitCode !== 0) {
                return {
                    passed: false,
                    input: testCase.input,
                    expectedOutput: testCase.expectedOutput,
                    actualOutput: null,
                    runtime: result.runtime,
                    memory: result.memory,
                    error: this.parseJavaRuntimeError(result.stderr),
                    status: 'error'
                };
            }

            // Parse output
            const actualOutput = this.parseJavaOutput(result.stdout);
            const passed = this.compareOutputs(actualOutput, testCase.expectedOutput);

            return {
                passed,
                input: testCase.input,
                expectedOutput: testCase.expectedOutput,
                actualOutput,
                runtime: result.runtime,
                memory: result.memory,
                status: passed ? 'passed' : 'failed'
            };
        } finally {
            this.cleanupTempFiles(tempFiles);
        }
    }

    /**
     * Creates a Java wrapper class that runs the user's solution
     * Uses simple JSON parsing without external dependencies
     */
    private createJavaWrapper(
        code: string,
        testCase: TestCase,
        signature: {methodName: string; returnType: string; parameters: Array<{name: string; type: string}>}
    ): string {
        const input = testCase.input as any;
        
        // Generate parameter declarations and parsing based on actual input
        const paramDeclarations: string[] = [];
        const paramNames: string[] = [];
        
        console.log('[Java] Creating wrapper with signature:', signature);
        console.log('[Java] Test case input:', input);
        
        for (const param of signature.parameters) {
            const inputKey = param.name;
            const value = input[inputKey];
            paramNames.push(param.name);
            
            console.log(`[Java] Processing param: ${param.name}, type: ${param.type}, value:`, value);
            
            if (value === undefined) {
                console.error(`[Java] ERROR: No value found for parameter "${param.name}" in input:`, input);
                paramDeclarations.push(`// ERROR: No value for ${param.name}`);
                continue;
            }
            
            if (param.type === 'int[]') {
                const arrayStr = JSON.stringify(value).replace(/[\[\]]/g, '').replace(/,/g, ', ');
                paramDeclarations.push(`int[] ${param.name} = {${arrayStr}};`);
            } else if (param.type === 'String[]') {
                const arrayStr = (value as string[]).map(s => `"${s}"`).join(', ');
                paramDeclarations.push(`String[] ${param.name} = {${arrayStr}};`);
            } else if (param.type.includes('List<String>')) {
                const arrayStr = (value as string[]).map(s => `"${s}"`).join(', ');
                paramDeclarations.push(`List<String> ${param.name} = Arrays.asList(${arrayStr});`);
            } else if (param.type.includes('List<Integer>')) {
                const arrayStr = (value as number[]).join(', ');
                paramDeclarations.push(`List<Integer> ${param.name} = Arrays.asList(${arrayStr});`);
            } else if (param.type === 'String') {
                paramDeclarations.push(`String ${param.name} = "${value}";`);
            } else if (param.type === 'int') {
                paramDeclarations.push(`int ${param.name} = ${value};`);
            } else if (param.type === 'boolean') {
                paramDeclarations.push(`boolean ${param.name} = ${value};`);
            } else {
                paramDeclarations.push(`// Unknown type: ${param.type} ${param.name}`);
            }
        }

        // Generate output serialization based on return type
        let outputCode = '';
        if (signature.returnType === 'int[]') {
            outputCode = `System.out.println(Arrays.toString(result).replace(" ", ""));`;
        } else if (signature.returnType === 'String[]') {
            outputCode = `System.out.print("[");
            for (int i = 0; i < result.length; i++) {
                if (i > 0) System.out.print(",");
                System.out.print("\\"" + result[i] + "\\"");
            }
            System.out.println("]");`;
        } else if (signature.returnType.includes('List<String>')) {
            outputCode = `System.out.print("[");
            for (int i = 0; i < result.size(); i++) {
                if (i > 0) System.out.print(",");
                System.out.print("\\"" + result.get(i) + "\\"");
            }
            System.out.println("]");`;
        } else if (signature.returnType.includes('List<Integer>')) {
            outputCode = `System.out.print("[");
            for (int i = 0; i < result.size(); i++) {
                if (i > 0) System.out.print(",");
                System.out.print(result.get(i));
            }
            System.out.println("]");`;
        } else if (signature.returnType === 'int') {
            outputCode = `System.out.println(result);`;
        } else if (signature.returnType === 'boolean') {
            outputCode = `System.out.println(result);`;
        } else if (signature.returnType === 'String') {
            outputCode = `System.out.println("\\"" + result + "\\"");`;
        } else {
            outputCode = `System.out.println("null");`;
        }
        
        return `
import java.util.*;

${code}

public class Wrapper {
    public static void main(String[] args) {
        try {
            Solution solution = new Solution();
            
            // Parse parameters
            ${paramDeclarations.join('\n            ')}
            
            // Call method
            ${signature.returnType} result = solution.${signature.methodName}(${paramNames.join(', ')});
            
            // Output result
            ${outputCode}
            
        } catch (Exception e) {
            System.err.println("ERROR: " + e.getClass().getSimpleName() + ": " + e.getMessage());
            e.printStackTrace(System.err);
            System.exit(1);
        }
    }
}
`;
    }

    /**
     * Parses Java compilation errors
     */
    private parseJavaCompileError(stderr: string): string {
        const lines = stderr.split('\n').filter(line => line.trim());
        // Return compilation errors, focusing on the error messages
        const errorLines = lines.filter(line => 
            line.includes('error:') || line.includes('Error:')
        );
        return errorLines.length > 0 ? errorLines.join('\n') : stderr;
    }

    /**
     * Parses Java runtime errors
     */
    private parseJavaRuntimeError(stderr: string): string {
        const lines = stderr.split('\n').filter(line => line.trim());
        
        // Look for ERROR: prefix from our wrapper
        const errorLine = lines.find(line => line.startsWith('ERROR:'));
        if (errorLine) {
            return errorLine.replace('ERROR: ', '');
        }
        
        // Look for exception information
        const exceptionLine = lines.find(line => line.includes('Exception'));
        if (exceptionLine) {
            return exceptionLine;
        }
        
        return lines.slice(-3).join('\n');
    }

    /**
     * Parses Java execution output
     */
    private parseJavaOutput(stdout: string): any {
        try {
            const trimmed = stdout.trim();
            if (!trimmed) {
                return null;
            }
            return JSON.parse(trimmed);
        } catch (error) {
            return stdout.trim();
        }
    }

    /**
     * Executes C++ code for a test case
     */
    private async executeCpp(
        code: string,
        testCase: TestCase,
        problemId: string,
        testIndex: number,
        signature: {methodName: string; returnType: string; parameters: Array<{name: string; type: string}>}
    ): Promise<TestResult> {
        console.log('[C++] Starting C++ execution');
        const tempFiles: string[] = [];

        try {
            // Create wrapper program that runs the solution
            const wrapperCode = this.createCppWrapper(code, testCase, signature);
            console.log('[C++] Created wrapper code:', wrapperCode.substring(0, 300) + '...');
            
            const cppFile = `${problemId}_${testIndex}.cpp`;
            const cppPath = this.createTempFile(cppFile, wrapperCode);
            console.log('[C++] Created temp file:', cppPath);
            tempFiles.push(cppPath);

            const binaryFile = `${problemId}_${testIndex}`;
            const binaryPath = path.join(this.tempDir, binaryFile);
            tempFiles.push(binaryPath);

            // Compile C++ code
            console.log('[C++] Compiling with g++...');
            const compileResult = await this.spawnProcess('g++', [
                '-std=c++17',
                '-o', binaryPath,
                cppPath
            ], {
                cwd: this.tempDir,
                timeout: 10000 // 10 seconds for compilation
            });
            console.log('[C++] Compilation result:', {
                exitCode: compileResult.exitCode,
                stdout: compileResult.stdout,
                stderr: compileResult.stderr
            });

            if (compileResult.exitCode !== 0) {
                return {
                    passed: false,
                    input: testCase.input,
                    expectedOutput: testCase.expectedOutput,
                    actualOutput: null,
                    runtime: 0,
                    memory: 0,
                    error: this.parseCppCompileError(compileResult.stderr),
                    status: 'error'
                };
            }

            // Execute C++ binary
            console.log('[C++] Executing binary:', binaryPath);
            const result = await this.spawnProcess(binaryPath, [], {
                timeout: this.resourceLimits.maxTimeSeconds * 1000
            });
            console.log('[C++] Execution result:', {
                exitCode: result.exitCode,
                timedOut: result.timedOut,
                memoryExceeded: result.memoryExceeded,
                stdout: result.stdout,
                stderr: result.stderr,
                runtime: result.runtime,
                memory: result.memory
            });

            // Check for memory limit exceeded
            if (result.memoryExceeded) {
                return {
                    passed: false,
                    input: testCase.input,
                    expectedOutput: testCase.expectedOutput,
                    actualOutput: null,
                    runtime: result.runtime,
                    memory: result.memory,
                    error: 'Memory Limit Exceeded',
                    status: 'mle'
                };
            }

            // Check for timeout
            if (result.timedOut) {
                return {
                    passed: false,
                    input: testCase.input,
                    expectedOutput: testCase.expectedOutput,
                    actualOutput: null,
                    runtime: result.runtime,
                    memory: result.memory,
                    error: 'Time Limit Exceeded',
                    status: 'tle'
                };
            }

            // Check for execution errors
            if (result.exitCode !== 0) {
                return {
                    passed: false,
                    input: testCase.input,
                    expectedOutput: testCase.expectedOutput,
                    actualOutput: null,
                    runtime: result.runtime,
                    memory: result.memory,
                    error: this.parseCppRuntimeError(result.stderr),
                    status: 'error'
                };
            }

            // Parse output
            const actualOutput = this.parseCppOutput(result.stdout);
            console.log('[C++] Parsed output:', actualOutput);
            
            const passed = this.compareOutputs(actualOutput, testCase.expectedOutput);
            console.log('[C++] Comparison result:', {
                passed,
                actualOutput,
                expectedOutput: testCase.expectedOutput
            });

            return {
                passed,
                input: testCase.input,
                expectedOutput: testCase.expectedOutput,
                actualOutput,
                runtime: result.runtime,
                memory: result.memory,
                status: passed ? 'passed' : 'failed'
            };
        } finally {
            console.log('[C++] Cleaning up temp files');
            this.cleanupTempFiles(tempFiles);
        }
    }

    /**
     * Creates a C++ wrapper program that runs the user's solution
     * Uses the extracted method signature to generate appropriate wrapper code
     */
    private createCppWrapper(
        code: string,
        testCase: TestCase,
        signature: {methodName: string; returnType: string; parameters: Array<{name: string; type: string}>}
    ): string {
        const inputJson = JSON.stringify(testCase.input).replace(/\\/g, '\\\\').replace(/"/g, '\\"');
        
        // Generate parameter parsing code based on signature
        const paramParsing = signature.parameters.map(param => {
            const inputKey = param.name;
            if (param.type.includes('vector<int>')) {
                return `vector<int> ${param.name} = SimpleJSON::parseIntArray(input["${inputKey}"]);`;
            } else if (param.type.includes('vector<string>')) {
                return `vector<string> ${param.name} = SimpleJSON::parseStringArray(input["${inputKey}"]);`;
            } else if (param.type === 'int') {
                return `int ${param.name} = SimpleJSON::parseInt(input["${inputKey}"]);`;
            } else if (param.type === 'string') {
                return `string ${param.name} = SimpleJSON::unquote(input["${inputKey}"]);`;
            } else if (param.type === 'bool') {
                return `bool ${param.name} = SimpleJSON::parseBool(input["${inputKey}"]);`;
            } else {
                return `// Unknown type: ${param.type} ${param.name}`;
            }
        }).join('\n        ');

        // Generate method call
        const paramNames = signature.parameters.map(p => p.name).join(', ');
        const methodCall = `auto result = solution.${signature.methodName}(${paramNames});`;

        // Generate output serialization based on return type
        let outputCode = '';
        if (signature.returnType.includes('vector<int>')) {
            outputCode = 'cout << toJSON(result) << endl;';
        } else if (signature.returnType.includes('vector<string>')) {
            outputCode = 'cout << toJSON(result) << endl;';
        } else if (signature.returnType === 'bool') {
            outputCode = 'cout << toJSON(result) << endl;';
        } else if (signature.returnType === 'int') {
            outputCode = 'cout << toJSON(result) << endl;';
        } else if (signature.returnType === 'string') {
            outputCode = 'cout << toJSON(result) << endl;';
        } else {
            outputCode = 'cout << "null" << endl;';
        }
        
        return `
#include <iostream>
#include <vector>
#include <string>
#include <sstream>
#include <map>
using namespace std;

${code}

// Simple JSON parser and serializer
class SimpleJSON {
public:
    static map<string, string> parseObject(const string& json) {
        map<string, string> result;
        size_t pos = json.find('{');
        if (pos == string::npos) return result;
        
        size_t end = json.find('}', pos);
        string content = json.substr(pos + 1, end - pos - 1);
        
        size_t i = 0;
        while (i < content.length()) {
            while (i < content.length() && isspace(content[i])) i++;
            if (i >= content.length()) break;
            
            if (content[i] != '"') break;
            i++;
            size_t keyStart = i;
            while (i < content.length() && content[i] != '"') i++;
            string key = content.substr(keyStart, i - keyStart);
            i++;
            
            while (i < content.length() && (isspace(content[i]) || content[i] == ':')) i++;
            
            size_t valueStart = i;
            if (content[i] == '"') {
                i++;
                while (i < content.length() && content[i] != '"') i++;
                i++;
            } else if (content[i] == '[') {
                int depth = 1;
                i++;
                while (i < content.length() && depth > 0) {
                    if (content[i] == '[') depth++;
                    if (content[i] == ']') depth--;
                    i++;
                }
            } else {
                while (i < content.length() && content[i] != ',' && content[i] != '}') i++;
            }
            string value = content.substr(valueStart, i - valueStart);
            result[key] = value;
            
            while (i < content.length() && (isspace(content[i]) || content[i] == ',')) i++;
        }
        
        return result;
    }
    
    static string unquote(const string& s) {
        if (s.length() >= 2 && s[0] == '"' && s[s.length()-1] == '"') {
            return s.substr(1, s.length() - 2);
        }
        return s;
    }
    
    static vector<int> parseIntArray(const string& s) {
        vector<int> result;
        size_t start = s.find('[');
        size_t end = s.find(']');
        if (start == string::npos || end == string::npos) return result;
        
        string content = s.substr(start + 1, end - start - 1);
        if (content.empty()) return result;
        
        stringstream ss(content);
        string item;
        while (getline(ss, item, ',')) {
            result.push_back(stoi(item));
        }
        return result;
    }
    
    static vector<string> parseStringArray(const string& s) {
        vector<string> result;
        size_t start = s.find('[');
        size_t end = s.find(']');
        if (start == string::npos || end == string::npos) return result;
        
        string content = s.substr(start + 1, end - start - 1);
        if (content.empty()) return result;
        
        stringstream ss(content);
        string item;
        while (getline(ss, item, ',')) {
            result.push_back(unquote(item));
        }
        return result;
    }
    
    static int parseInt(const string& s) {
        return stoi(s);
    }
    
    static bool parseBool(const string& s) {
        return s == "true";
    }
};

// JSON serialization templates
template<typename T>
string toJSON(const T& val);

template<>
string toJSON<bool>(const bool& val) {
    return val ? "true" : "false";
}

template<>
string toJSON<int>(const int& val) {
    return to_string(val);
}

template<>
string toJSON<string>(const string& val) {
    return "\\"" + val + "\\"";
}

template<>
string toJSON<vector<int>>(const vector<int>& val) {
    string result = "[";
    for (size_t i = 0; i < val.size(); i++) {
        if (i > 0) result += ",";
        result += to_string(val[i]);
    }
    result += "]";
    return result;
}

template<>
string toJSON<vector<string>>(const vector<string>& val) {
    string result = "[";
    for (size_t i = 0; i < val.size(); i++) {
        if (i > 0) result += ",";
        result += "\\"" + val[i] + "\\"";
    }
    result += "]";
    return result;
}

int main() {
    try {
        Solution solution;
        
        // Parse input JSON
        string inputJson = "${inputJson}";
        map<string, string> input = SimpleJSON::parseObject(inputJson);
        
        // Parse parameters
        ${paramParsing}
        
        // Call method
        ${methodCall}
        
        // Output result
        ${outputCode}
        
        return 0;
        
    } catch (const exception& e) {
        cerr << "ERROR: " << e.what() << endl;
        return 1;
    } catch (...) {
        cerr << "ERROR: Unknown exception" << endl;
        return 1;
    }
}
`;
    }

    /**
     * Parses C++ compilation errors
     */
    private parseCppCompileError(stderr: string): string {
        const lines = stderr.split('\n').filter(line => line.trim());
        // Return compilation errors, focusing on error messages
        const errorLines = lines.filter(line => 
            line.includes('error:') || line.includes('Error:')
        );
        return errorLines.length > 0 ? errorLines.join('\n') : stderr;
    }

    /**
     * Parses C++ runtime errors
     */
    private parseCppRuntimeError(stderr: string): string {
        const lines = stderr.split('\n').filter(line => line.trim());
        
        // Look for ERROR: prefix from our wrapper
        const errorLine = lines.find(line => line.startsWith('ERROR:'));
        if (errorLine) {
            return errorLine.replace('ERROR: ', '');
        }
        
        return lines.slice(-3).join('\n');
    }

    /**
     * Parses C++ execution output
     */
    private parseCppOutput(stdout: string): any {
        console.log('[C++] Parsing output, raw stdout:', JSON.stringify(stdout));
        try {
            const trimmed = stdout.trim();
            console.log('[C++] Trimmed stdout:', JSON.stringify(trimmed));
            
            if (!trimmed) {
                console.log('[C++] Empty output, returning null');
                return null;
            }
            
            // Handle boolean values
            if (trimmed === 'true') {
                console.log('[C++] Parsed as boolean true');
                return true;
            }
            if (trimmed === 'false') {
                console.log('[C++] Parsed as boolean false');
                return false;
            }
            
            // Handle array notation [1,2,3] or [1, 2, 3]
            if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
                try {
                    // Remove spaces after commas for consistent parsing
                    const normalized = trimmed.replace(/,\s*/g, ',');
                    const parsed = JSON.parse(normalized);
                    console.log('[C++] Parsed as array:', parsed);
                    return parsed;
                } catch (parseError) {
                    console.log('[C++] Array parse failed, trying manual parse');
                    // Manual parse for simple arrays
                    const content = trimmed.slice(1, -1).trim();
                    if (content === '') {
                        return [];
                    }
                    const elements = content.split(',').map(s => {
                        const num = parseInt(s.trim());
                        return isNaN(num) ? s.trim() : num;
                    });
                    console.log('[C++] Manually parsed array:', elements);
                    return elements;
                }
            }
            
            // Try to parse as JSON
            const parsed = JSON.parse(trimmed);
            console.log('[C++] Successfully parsed JSON:', parsed);
            return parsed;
        } catch (error) {
            console.log('[C++] All parsing failed, returning raw trimmed output');
            return stdout.trim();
        }
    }

    /**
     * Compares actual output with expected output
     */
    private compareOutputs(actual: any, expected: any): boolean {
        // Deep equality check
        const actualStr = JSON.stringify(actual);
        const expectedStr = JSON.stringify(expected);
        const isEqual = actualStr === expectedStr;
        
        console.log('[Compare] Comparing outputs:', {
            actual,
            expected,
            actualStr,
            expectedStr,
            isEqual
        });
        
        return isEqual;
    }

    /**
     * Cleans up all temporary files in the temp directory
     */
    cleanup(): void {
        try {
            if (fs.existsSync(this.tempDir)) {
                const files = fs.readdirSync(this.tempDir);
                for (const file of files) {
                    const filePath = path.join(this.tempDir, file);
                    fs.unlinkSync(filePath);
                }
            }
        } catch (error) {
            console.error('Failed to cleanup temp directory:', error);
        }
    }
}
