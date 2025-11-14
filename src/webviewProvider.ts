import * as vscode from 'vscode';
import { ProblemManager } from './problemManager';
import { LanguageDetector } from './languageDetector';
import { CodeRunner } from './codeRunner';
import { Problem, Language, WebviewMessage, ExecutionRequest } from './types';

/**
 * Webview View Provider for LeetCode Local Extension
 * Implements vscode.WebviewViewProvider interface
 * Requirements: 1.2, 1.3, 3.2, 4.1, 8.5
 */
export class LeetCodeWebviewProvider implements vscode.WebviewViewProvider {
    public static readonly viewType = 'leetcodeLocal.problemView';

    private _view?: vscode.WebviewView;
    private _currentProblem?: Problem;
    private _currentLanguage: Language = Language.Python;
    private _codeCache: Map<string, Map<Language, string>> = new Map(); // problemId -> language -> code
    private _context: vscode.ExtensionContext;
    private _codeRunner: CodeRunner;

    // State keys for persistence
    // Requirements: 3.4, 3.5
    private static readonly STATE_CURRENT_PROBLEM_ID = 'leetcodeLocal.currentProblemId';
    private static readonly STATE_CURRENT_LANGUAGE = 'leetcodeLocal.currentLanguage';
    private static readonly STATE_CODE_CACHE = 'leetcodeLocal.codeCache';

    constructor(
        private readonly _extensionUri: vscode.Uri,
        private readonly _problemManager: ProblemManager,
        private readonly _languageDetector: LanguageDetector,
        context: vscode.ExtensionContext
    ) {
        this._context = context;
        this._codeRunner = new CodeRunner({ maxMemoryMB: 256, maxTimeSeconds: 5 });
        this._restoreState();
    }

    /**
     * Resolves the webview view
     * Called when the view is first opened
     * Requirements: 3.4, 3.5
     */
    public resolveWebviewView(
        webviewView: vscode.WebviewView,
        _context: vscode.WebviewViewResolveContext,
        _token: vscode.CancellationToken
    ) {
        this._view = webviewView;

        // Configure webview options
        webviewView.webview.options = {
            enableScripts: true,
            localResourceRoots: [
                vscode.Uri.joinPath(this._extensionUri, 'webview')
            ]
        };

        // Set the HTML content
        webviewView.webview.html = this._getHtmlForWebview(webviewView.webview);

        // Handle messages from the webview
        webviewView.webview.onDidReceiveMessage(
            message => {
                this._handleMessage(message);
            }
        );

        // Restore the last viewed problem if available
        // Requirements: 3.4, 3.5
        if (this._currentProblem) {
            this._handleLoadProblem(this._currentProblem.id);
        }
    }

    /**
     * Send a message to the webview
     * Requirements: 3.2, 4.1
     */
    public sendMessage(message: any): void {
        console.log('[WebviewProvider] sendMessage called:', {
            hasView: !!this._view,
            messageType: message.type,
            message
        });
        
        if (this._view) {
            this._view.webview.postMessage(message);
            console.log('[WebviewProvider] Message posted to webview');
        } else {
            console.warn('[WebviewProvider] No view available to send message');
        }
    }

    /**
     * Load a specific problem by ID
     * Requirements: 8.5
     */
    public loadProblem(problemId: string): void {
        const problem = this._problemManager.getProblem(problemId);
        if (problem) {
            this._handleLoadProblem(problemId);
        } else {
            vscode.window.showErrorMessage(`Problem not found: ${problemId}`);
        }
    }

    /**
     * Get the current problem
     */
    public getCurrentProblem(): Problem | undefined {
        return this._currentProblem;
    }

    /**
     * Handle messages received from the webview
     * Requirements: 3.2, 4.1, 8.5, 3.4, 3.5
     */
    private async _handleMessage(message: WebviewMessage): Promise<void> {
        switch (message.command) {
            case 'loadProblem':
                this._handleLoadProblem(message.data?.problemId);
                break;
            case 'runCode':
                await this._handleRunCode(message.data);
                break;
            case 'submitCode':
                await this._handleSubmitCode(message.data);
                break;
            case 'resetCode':
                this._handleResetCode(message.data);
                break;
            case 'changeLanguage':
                this._handleChangeLanguage(message.data?.language);
                break;
            case 'navigateProblem':
                this._handleNavigateProblem(message.data?.direction);
                break;
            case 'saveCode':
                this._handleSaveCode(message.data);
                break;
            default:
                console.warn('Unknown command:', message.command);
        }
    }

    /**
     * Handle loadProblem command
     * Loads a problem from the Problem Manager and sends it to the webview
     * Requirements: 8.5, 3.4, 3.5
     */
    private _handleLoadProblem(problemId: string): void {
        if (!problemId) {
            vscode.window.showErrorMessage('No problem ID provided');
            return;
        }

        const problem = this._problemManager.getProblem(problemId);
        if (!problem) {
            vscode.window.showErrorMessage(`Problem not found: ${problemId}`);
            return;
        }

        // Save current code before switching problems
        if (this._currentProblem) {
            this._saveCurrentCode();
        }

        this._currentProblem = problem;

        // Get cached code or use template
        const cachedCode = this._getCachedCode(problem.id, this._currentLanguage);
        const code = cachedCode || this._getTemplateForLanguage(problem, this._currentLanguage);

        // Persist state after loading problem
        // Requirements: 3.4, 3.5
        this._persistState();

        // Send problem data to webview
        this.sendMessage({
            type: 'loadProblem',
            problem: problem,
            language: this._currentLanguage,
            code: code
        });

        console.log(`Loaded problem: ${problem.title}`);
    }

    /**
     * Handle runCode command
     * Executes the user's code using Code Runner
     * Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 6.5, 7.1, 7.2
     */
    private async _handleRunCode(data: any): Promise<void> {
        console.log('[WebviewProvider] _handleRunCode called with data:', data);
        
        if (!this._currentProblem) {
            console.error('[WebviewProvider] No problem loaded');
            vscode.window.showErrorMessage('No problem loaded');
            return;
        }

        const { code, language } = data;
        console.log('[WebviewProvider] Extracted code and language:', {
            hasCode: !!code,
            codeLength: code?.length,
            language
        });

        if (!code || !language) {
            console.error('[WebviewProvider] Invalid code execution request');
            vscode.window.showErrorMessage('Invalid code execution request');
            return;
        }

        // Check if language runtime is installed before running code
        // Requirements: 6.5, 7.1, 7.2
        const languageEnum = language as Language;
        if (this._languageDetector.isDetectionComplete() && !this._languageDetector.isInstalled(languageEnum)) {
            this._languageDetector.notifyMissingRuntime(languageEnum, this._extensionUri);
            return;
        }

        // Save the current code
        this._cacheCode(this._currentProblem.id, language, code);

        // Show progress notification
        await vscode.window.withProgress({
            location: vscode.ProgressLocation.Notification,
            title: 'Running code...',
            cancellable: false
        }, async (_progress) => {
            try {
                // Create execution request
                // Requirements: 4.2
                const request: ExecutionRequest = {
                    language: languageEnum,
                    code: code,
                    testCases: this._currentProblem!.testCases,
                    problemId: this._currentProblem!.id
                };

                console.log('[WebviewProvider] Created execution request:', {
                    problemId: request.problemId,
                    language: request.language,
                    testCaseCount: request.testCases.length,
                    testCases: request.testCases
                });

                // Execute code using Code Runner
                // Requirements: 4.2, 4.3, 4.4, 4.5
                console.log('[WebviewProvider] Calling codeRunner.execute...');
                const result = await this._codeRunner.execute(request);

                console.log('[WebviewProvider] Execution completed:', {
                    totalPassed: result.totalPassed,
                    totalFailed: result.totalFailed,
                    overallStatus: result.overallStatus,
                    testResults: result.testResults
                });

                // Send execution results back to webview
                // Requirements: 4.3, 4.4, 4.5, 4.6
                console.log('[WebviewProvider] Sending executionResult message to webview');
                this.sendMessage({
                    type: 'executionResult',
                    result: result
                });

                // Show summary notification
                if (result.overallStatus === 'passed') {
                    vscode.window.showInformationMessage(
                        `✓ All ${result.totalPassed} test cases passed!`
                    );
                } else {
                    vscode.window.showWarningMessage(
                        `${result.totalPassed}/${result.totalPassed + result.totalFailed} test cases passed`
                    );
                }

            } catch (error) {
                // Handle execution errors
                // Requirements: 4.6
                const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
                console.error('Code execution error:', error);

                // Send error result to webview
                this.sendMessage({
                    type: 'executionResult',
                    result: {
                        testResults: [],
                        totalPassed: 0,
                        totalFailed: this._currentProblem!.testCases.length,
                        overallStatus: 'error',
                        error: errorMessage
                    }
                });

                vscode.window.showErrorMessage(`Code execution failed: ${errorMessage}`);
            }
        });
    }

    /**
     * Handle submitCode command
     * Submits the user's code (same as run for now)
     * Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6
     */
    private async _handleSubmitCode(data: any): Promise<void> {
        // For this extension, submit is the same as run
        await this._handleRunCode(data);
    }

    /**
     * Handle resetCode command
     * Resets the code editor to the original template
     * Requirements: 3.2
     */
    private _handleResetCode(data: any): void {
        if (!this._currentProblem) {
            vscode.window.showErrorMessage('No problem loaded');
            return;
        }

        const language = data?.language || this._currentLanguage;

        // Clear cached code for this problem and language
        const problemCache = this._codeCache.get(this._currentProblem.id);
        if (problemCache) {
            problemCache.delete(language);
        }

        // Get the template
        const template = this._getTemplateForLanguage(this._currentProblem, language);

        // Send reset message to webview
        this.sendMessage({
            type: 'codeReset',
            code: template,
            language: language
        });

        console.log(`Reset code for problem: ${this._currentProblem.title}, language: ${language}`);
    }

    /**
     * Handle changeLanguage command
     * Switches the programming language and loads appropriate template/cached code
     * Requirements: 3.2, 6.5, 7.1, 7.2, 3.4, 3.5
     */
    private _handleChangeLanguage(language: string): void {
        if (!this._currentProblem) {
            vscode.window.showErrorMessage('No problem loaded');
            return;
        }

        // Validate language
        const validLanguages = [Language.Python, Language.Java, Language.Cpp];
        const newLanguage = language as Language;
        if (!validLanguages.includes(newLanguage)) {
            vscode.window.showErrorMessage(`Invalid language: ${language}`);
            return;
        }

        // Check if language runtime is installed
        // Requirements: 6.5, 7.1, 7.2
        if (this._languageDetector.isDetectionComplete() && !this._languageDetector.isInstalled(newLanguage)) {
            this._languageDetector.notifyMissingRuntime(newLanguage, this._extensionUri);
            // Still allow language change even if runtime is not installed
        }

        // Save current code before switching
        this._saveCurrentCode();

        this._currentLanguage = newLanguage;

        // Persist state after language change
        // Requirements: 3.4, 3.5
        this._persistState();

        // Get cached code or template for new language
        const cachedCode = this._getCachedCode(this._currentProblem.id, newLanguage);
        const code = cachedCode || this._getTemplateForLanguage(this._currentProblem, newLanguage);

        // Send language change message to webview
        this.sendMessage({
            type: 'languageChanged',
            language: newLanguage,
            code: code
        });

        console.log(`Changed language to: ${newLanguage}`);
    }

    /**
     * Handle navigateProblem command
     * Navigates to the next, previous, or shows problem list
     * Requirements: 8.5
     */
    private _handleNavigateProblem(direction: string): void {
        if (!direction) {
            vscode.window.showErrorMessage('No navigation direction provided');
            return;
        }

        switch (direction) {
            case 'next':
                this._navigateToNextProblem();
                break;
            case 'prev':
            case 'previous':
                this._navigateToPreviousProblem();
                break;
            case 'list':
                this._showProblemList();
                break;
            default:
                console.warn('Unknown navigation direction:', direction);
        }
    }

    /**
     * Navigate to the next problem
     */
    private _navigateToNextProblem(): void {
        if (!this._currentProblem) {
            // Load first problem if none is loaded
            const problems = this._problemManager.getAllProblems();
            if (problems.length > 0) {
                this._handleLoadProblem(problems[0].id);
            }
            return;
        }

        const nextProblem = this._problemManager.getNextProblem(this._currentProblem.id);
        if (nextProblem) {
            this._handleLoadProblem(nextProblem.id);
        } else {
            vscode.window.showInformationMessage('You are at the last problem');
        }
    }

    /**
     * Navigate to the previous problem
     */
    private _navigateToPreviousProblem(): void {
        if (!this._currentProblem) {
            // Load first problem if none is loaded
            const problems = this._problemManager.getAllProblems();
            if (problems.length > 0) {
                this._handleLoadProblem(problems[0].id);
            }
            return;
        }

        const prevProblem = this._problemManager.getPreviousProblem(this._currentProblem.id);
        if (prevProblem) {
            this._handleLoadProblem(prevProblem.id);
        } else {
            vscode.window.showInformationMessage('You are at the first problem');
        }
    }

    /**
     * Show the problem list using the search command
     * Requirements: 8.5, 11.1
     */
    private _showProblemList(): void {
        // Trigger the search problem command
        vscode.commands.executeCommand('leetcodeLocal.searchProblem');
    }

    /**
     * Handle saveCode command from webview
     * Requirements: 3.4, 3.5
     */
    private _handleSaveCode(data: any): void {
        if (!data || !data.problemId || !data.language || data.code === undefined) {
            return;
        }

        this._cacheCode(data.problemId, data.language as Language, data.code);
    }

    /**
     * Save the current code to cache
     */
    private _saveCurrentCode(): void {
        // This will be called by webview when code changes
        // For now, it's a placeholder for state management
    }

    /**
     * Cache code for a specific problem and language
     * Requirements: 3.4, 3.5
     */
    private _cacheCode(problemId: string, language: Language, code: string): void {
        if (!this._codeCache.has(problemId)) {
            this._codeCache.set(problemId, new Map());
        }
        this._codeCache.get(problemId)!.set(language, code);
        
        // Persist to workspace state
        this._persistState();
    }

    /**
     * Get cached code for a specific problem and language
     */
    private _getCachedCode(problemId: string, language: Language): string | undefined {
        return this._codeCache.get(problemId)?.get(language);
    }

    /**
     * Restore state from workspace storage
     * Requirements: 3.4, 3.5
     */
    private _restoreState(): void {
        // Restore current problem ID
        const savedProblemId = this._context.workspaceState.get<string>(
            LeetCodeWebviewProvider.STATE_CURRENT_PROBLEM_ID
        );
        
        if (savedProblemId) {
            const problem = this._problemManager.getProblem(savedProblemId);
            if (problem) {
                this._currentProblem = problem;
            }
        }

        // Restore current language
        const savedLanguage = this._context.workspaceState.get<Language>(
            LeetCodeWebviewProvider.STATE_CURRENT_LANGUAGE
        );
        
        if (savedLanguage) {
            this._currentLanguage = savedLanguage;
        }

        // Restore code cache
        const savedCodeCache = this._context.workspaceState.get<any>(
            LeetCodeWebviewProvider.STATE_CODE_CACHE
        );
        
        if (savedCodeCache) {
            // Convert the saved object back to Map structure
            this._codeCache = new Map();
            for (const [problemId, languageMap] of Object.entries(savedCodeCache)) {
                const langMap = new Map<Language, string>();
                for (const [lang, code] of Object.entries(languageMap as any)) {
                    langMap.set(lang as Language, code as string);
                }
                this._codeCache.set(problemId, langMap);
            }
        }

        console.log('State restored:', {
            problemId: savedProblemId,
            language: savedLanguage,
            cachedProblems: this._codeCache.size
        });
    }

    /**
     * Persist state to workspace storage
     * Requirements: 3.4, 3.5
     */
    private _persistState(): void {
        // Save current problem ID
        if (this._currentProblem) {
            this._context.workspaceState.update(
                LeetCodeWebviewProvider.STATE_CURRENT_PROBLEM_ID,
                this._currentProblem.id
            );
        }

        // Save current language
        this._context.workspaceState.update(
            LeetCodeWebviewProvider.STATE_CURRENT_LANGUAGE,
            this._currentLanguage
        );

        // Save code cache (convert Map to plain object for JSON serialization)
        const codeCacheObj: any = {};
        for (const [problemId, languageMap] of this._codeCache.entries()) {
            codeCacheObj[problemId] = {};
            for (const [lang, code] of languageMap.entries()) {
                codeCacheObj[problemId][lang] = code;
            }
        }
        
        this._context.workspaceState.update(
            LeetCodeWebviewProvider.STATE_CODE_CACHE,
            codeCacheObj
        );

        console.log('State persisted:', {
            problemId: this._currentProblem?.id,
            language: this._currentLanguage,
            cachedProblems: this._codeCache.size
        });
    }

    /**
     * Get the template for a specific language
     */
    private _getTemplateForLanguage(problem: Problem, language: Language): string {
        switch (language) {
            case Language.Python:
                return problem.templates.python;
            case Language.Java:
                return problem.templates.java;
            case Language.Cpp:
                return problem.templates.cpp;
            default:
                return problem.templates.python;
        }
    }

    /**
     * Cleanup resources when extension is deactivated
     * Requirement: 5.5
     */
    public cleanup(): void {
        console.log('Cleaning up webview provider resources');
        
        // Clean up temporary files created by CodeRunner
        if (this._codeRunner) {
            try {
                this._codeRunner.cleanup();
                console.log('CodeRunner cleanup complete');
            } catch (error) {
                console.error('Error during CodeRunner cleanup:', error);
            }
        }
        
        // Save current state before cleanup
        try {
            this._persistState();
            console.log('State persisted before cleanup');
        } catch (error) {
            console.error('Error persisting state during cleanup:', error);
        }
    }

    /**
     * Generate HTML content for the webview
     */
    private _getHtmlForWebview(webview: vscode.Webview): string {
        // Get URIs for webview resources
        const scriptUri = webview.asWebviewUri(
            vscode.Uri.joinPath(this._extensionUri, 'webview', 'script.js')
        );
        const styleUri = webview.asWebviewUri(
            vscode.Uri.joinPath(this._extensionUri, 'webview', 'styles.css')
        );

        // Use a nonce to whitelist which scripts can be run
        const nonce = getNonce();

        // Read the HTML template and replace placeholders
        return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${webview.cspSource} 'unsafe-inline'; script-src 'nonce-${nonce}';">
    <title>LeetCode Local</title>
    <link rel="stylesheet" href="${styleUri}">
</head>
<body>
    <div class="container">
        <!-- Header Section -->
        <div class="header">
            <div class="header-left">
                <h1 class="problem-title" id="problemTitle">Loading...</h1>
                <span class="difficulty-badge" id="difficultyBadge">Easy</span>
            </div>
            <div class="navigation">
                <button class="nav-btn prev" id="prevBtn" title="Previous Problem">
                    <span>←</span>
                </button>
                <button class="nav-btn list" id="listBtn" title="Problem List">
                    Problem List
                </button>
                <button class="nav-btn next" id="nextBtn" title="Next Problem">
                    <span>→</span>
                </button>
            </div>
        </div>

        <!-- Main Content Area -->
        <div class="main-content">
            <!-- Left Panel: Problem Description -->
            <div class="left-panel">
                <div class="description-section">
                    <div class="description-content" id="descriptionContent">
                        <p>Select a problem to get started.</p>
                    </div>
                    
                    <div class="examples-section" id="examplesSection">
                        <!-- Examples will be dynamically inserted here -->
                    </div>
                    
                    <div class="constraints-section" id="constraintsSection">
                        <!-- Constraints will be dynamically inserted here -->
                    </div>
                </div>
            </div>

            <!-- Right Panel: Code Editor and Results -->
            <div class="right-panel">
                <!-- Code Section -->
                <div class="code-section">
                    <div class="language-selector">
                        <label for="languageSelect">Language:</label>
                        <select id="languageSelect" class="language-dropdown">
                            <option value="python">Python</option>
                            <option value="java">Java</option>
                            <option value="cpp">C++</option>
                        </select>
                    </div>
                    
                    <div class="editor-container">
                        <textarea 
                            id="codeEditor" 
                            class="code-editor" 
                            spellcheck="false"
                            placeholder="// Write your code here..."
                        ></textarea>
                    </div>
                    
                    <div class="action-buttons">
                        <button class="action-btn run-btn" id="runBtn">
                            <span class="btn-icon">▶</span>
                            <span class="btn-text">Run Code</span>
                        </button>
                        <button class="action-btn submit-btn" id="submitBtn">
                            <span class="btn-icon">✓</span>
                            <span class="btn-text">Submit</span>
                        </button>
                        <button class="action-btn reset-btn" id="resetBtn">
                            <span class="btn-icon">↻</span>
                            <span class="btn-text">Reset</span>
                        </button>
                    </div>
                </div>

                <!-- Test Results Section -->
                <div class="results-section">
                    <div class="results-header">
                        <h3>Test Results</h3>
                    </div>
                    
                    <div class="test-tabs" id="testTabs">
                        <!-- Test case tabs will be dynamically inserted here -->
                    </div>
                    
                    <div class="test-output" id="testOutput">
                        <div class="output-placeholder">
                            <p>Run your code to see test results</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <script nonce="${nonce}" src="${scriptUri}"></script>
</body>
</html>`;
    }
}

/**
 * Generate a random nonce for CSP
 */
function getNonce() {
    let text = '';
    const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    for (let i = 0; i < 32; i++) {
        text += possible.charAt(Math.floor(Math.random() * possible.length));
    }
    return text;
}
