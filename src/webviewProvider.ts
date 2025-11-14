import * as vscode from 'vscode';
import { ProblemManager } from './problemManager';
import { Problem, Language, WebviewMessage } from './types';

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

    constructor(
        private readonly _extensionUri: vscode.Uri,
        private readonly _problemManager: ProblemManager
    ) {}

    /**
     * Resolves the webview view
     * Called when the view is first opened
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
    }

    /**
     * Send a message to the webview
     * Requirements: 3.2, 4.1
     */
    public sendMessage(message: any): void {
        if (this._view) {
            this._view.webview.postMessage(message);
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
     * Requirements: 3.2, 4.1, 8.5
     */
    private _handleMessage(message: WebviewMessage): void {
        switch (message.command) {
            case 'loadProblem':
                this._handleLoadProblem(message.data?.problemId);
                break;
            case 'runCode':
                this._handleRunCode(message.data);
                break;
            case 'submitCode':
                this._handleSubmitCode(message.data);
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
            default:
                console.warn('Unknown command:', message.command);
        }
    }

    /**
     * Handle loadProblem command
     * Loads a problem from the Problem Manager and sends it to the webview
     * Requirements: 8.5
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
     * Executes the user's code (will be implemented with Code Runner integration)
     * Requirements: 4.1
     */
    private _handleRunCode(data: any): void {
        if (!this._currentProblem) {
            vscode.window.showErrorMessage('No problem loaded');
            return;
        }

        const { code, language } = data;
        if (!code || !language) {
            vscode.window.showErrorMessage('Invalid code execution request');
            return;
        }

        // Save the current code
        this._cacheCode(this._currentProblem.id, language, code);

        // TODO: This will be implemented in task 7.4 (Wire up Code Runner integration)
        console.log('Run code requested:', {
            problemId: this._currentProblem.id,
            language,
            codeLength: code.length
        });

        // For now, send a placeholder response
        this.sendMessage({
            type: 'executionResult',
            result: {
                message: 'Code execution will be implemented in task 7.4'
            }
        });
    }

    /**
     * Handle submitCode command
     * Submits the user's code (same as run for now)
     * Requirements: 4.1
     */
    private _handleSubmitCode(data: any): void {
        // For this extension, submit is the same as run
        this._handleRunCode(data);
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
     * Requirements: 3.2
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

        // Save current code before switching
        this._saveCurrentCode();

        this._currentLanguage = newLanguage;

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
     * Show the problem list (will be implemented with Command Handler)
     */
    private _showProblemList(): void {
        // TODO: This will be implemented in task 8 (Command Handler)
        console.log('Show problem list requested');
        vscode.window.showInformationMessage('Problem list will be implemented in task 8');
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
     */
    private _cacheCode(problemId: string, language: Language, code: string): void {
        if (!this._codeCache.has(problemId)) {
            this._codeCache.set(problemId, new Map());
        }
        this._codeCache.get(problemId)!.set(language, code);
    }

    /**
     * Get cached code for a specific problem and language
     */
    private _getCachedCode(problemId: string, language: Language): string | undefined {
        return this._codeCache.get(problemId)?.get(language);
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
