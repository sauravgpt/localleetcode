/**
 * Type definitions for the LeetCode Local Extension
 */

/**
 * Supported programming languages
 */
export enum Language {
    Python = 'python',
    Java = 'java',
    Cpp = 'cpp'
}

/**
 * Problem difficulty levels
 */
export type Difficulty = 'Easy' | 'Medium' | 'Hard';

/**
 * Example test case shown in problem description
 */
export interface Example {
    input: string;
    output: string;
    explanation?: string;
}

/**
 * Test case for validating user solutions
 */
export interface TestCase {
    input: any;
    expectedOutput: any;
    hidden?: boolean;
}

/**
 * Code templates for different languages
 */
export interface Templates {
    python: string;
    java: string;
    cpp: string;
}

/**
 * Complete problem definition
 */
export interface Problem {
    id: string;
    title: string;
    difficulty: Difficulty;
    description: string;
    examples: Example[];
    constraints: string[];
    testCases: TestCase[];
    templates: Templates;
}

/**
 * Runtime detection information
 */
export interface RuntimeInfo {
    installed: boolean;
    version?: string;
    path?: string;
    error?: string;
}

/**
 * Resource limits for code execution
 */
export interface ResourceLimits {
    maxMemoryMB: number;  // 256
    maxTimeSeconds: number;  // 5
}

/**
 * Test execution status
 */
export type TestStatus = 'passed' | 'failed' | 'error' | 'tle' | 'mle';

/**
 * Result of a single test case execution
 */
export interface TestResult {
    passed: boolean;
    input: any;
    expectedOutput: any;
    actualOutput: any;
    runtime: number;
    memory: number;
    error?: string;
    status: TestStatus;
}

/**
 * Request to execute user code
 */
export interface ExecutionRequest {
    language: Language;
    code: string;
    testCases: TestCase[];
    problemId: string;
}

/**
 * Overall execution result
 */
export interface ExecutionResult {
    testResults: TestResult[];
    totalPassed: number;
    totalFailed: number;
    overallStatus: 'passed' | 'failed' | 'error';
}

/**
 * Message sent between webview and extension
 */
export interface WebviewMessage {
    command: 'loadProblem' | 'runCode' | 'submitCode' | 'resetCode' | 
             'changeLanguage' | 'navigateProblem' | 'saveCode';
    data?: any;
}

/**
 * Context for error handling
 */
export interface ExecutionContext {
    language: Language;
    problemId: string;
    testCaseIndex: number;
}
