/**
 * LeetCode Local Extension - Webview UI Script
 * Handles all UI interactivity and communication with the extension
 */

(function() {
    'use strict';

    // Get VS Code API
    const vscode = acquireVsCodeApi();

    // State management
    let currentProblem = null;
    let currentLanguage = 'python';
    let currentCode = '';
    let originalTemplates = {};
    let testResults = [];
    let activeTestTab = 0;

    // DOM Elements
    const elements = {
        // Header
        problemTitle: document.getElementById('problemTitle'),
        difficultyBadge: document.getElementById('difficultyBadge'),
        prevBtn: document.getElementById('prevBtn'),
        nextBtn: document.getElementById('nextBtn'),
        listBtn: document.getElementById('listBtn'),
        
        // Description
        descriptionContent: document.getElementById('descriptionContent'),
        examplesSection: document.getElementById('examplesSection'),
        constraintsSection: document.getElementById('constraintsSection'),
        
        // Code editor
        languageSelect: document.getElementById('languageSelect'),
        codeEditor: document.getElementById('codeEditor'),
        
        // Action buttons
        runBtn: document.getElementById('runBtn'),
        submitBtn: document.getElementById('submitBtn'),
        resetBtn: document.getElementById('resetBtn'),
        
        // Test results
        testTabs: document.getElementById('testTabs'),
        testOutput: document.getElementById('testOutput')
    };

    // ============================================================================
    // Event Listeners
    // ============================================================================

    /**
     * Language selector change handler
     * Requirement 3.1, 3.2: Switch between Python, Java, and C++
     */
    elements.languageSelect.addEventListener('change', (e) => {
        const newLanguage = e.target.value;
        handleLanguageChange(newLanguage);
    });

    /**
     * Code editor input handling
     * Tracks user code changes
     * Requirements: 3.4, 3.5
     */
    let saveCodeTimeout = null;
    elements.codeEditor.addEventListener('input', (e) => {
        currentCode = e.target.value;
        
        // Debounce code saving to avoid excessive messages
        if (saveCodeTimeout) {
            clearTimeout(saveCodeTimeout);
        }
        
        saveCodeTimeout = setTimeout(() => {
            if (currentProblem) {
                // Send code to extension for persistence
                vscode.postMessage({
                    command: 'saveCode',
                    data: {
                        problemId: currentProblem.id,
                        language: currentLanguage,
                        code: currentCode
                    }
                });
            }
        }, 500); // Save after 500ms of no typing
    });

    /**
     * Run Code button handler
     * Requirement 4.1: Execute code against test cases
     */
    elements.runBtn.addEventListener('click', () => {
        handleRunCode();
    });

    /**
     * Submit button handler
     * Same as Run Code for now
     */
    elements.submitBtn.addEventListener('click', () => {
        handleRunCode();
    });

    /**
     * Reset button handler
     * Requirement 3.2: Reset code to original template
     */
    elements.resetBtn.addEventListener('click', () => {
        handleResetCode();
    });

    /**
     * Previous problem button handler
     * Requirement 8.3: Navigate between problems
     */
    elements.prevBtn.addEventListener('click', () => {
        handleNavigateProblem('prev');
    });

    /**
     * Next problem button handler
     * Requirement 8.3: Navigate between problems
     */
    elements.nextBtn.addEventListener('click', () => {
        handleNavigateProblem('next');
    });

    /**
     * Problem list button handler
     * Requirement 8.3: Show problem list
     */
    elements.listBtn.addEventListener('click', () => {
        handleNavigateProblem('list');
    });

    // ============================================================================
    // Message Handling from Extension
    // ============================================================================

    /**
     * Handle messages from the extension
     * Requirement 4.3, 10.1, 10.2, 10.3, 10.4: Receive and process messages from extension
     */
    window.addEventListener('message', (event) => {
        const message = event.data;
        
        switch (message.type) {
            case 'loadProblem':
                // Load problem with code and language
                loadProblem(message.problem, message.language, message.code);
                break;
            case 'executionResult':
                // Display test execution results
                displayExecutionResults(message.result);
                break;
            case 'codeReset':
                // Reset code to template
                handleCodeReset(message.code, message.language);
                break;
            case 'languageChanged':
                // Update language and code
                handleLanguageChanged(message.language, message.code);
                break;
            case 'runtimeStatus':
                // Handle runtime detection status
                handleRuntimeStatus(message.runtimes);
                break;
            case 'error':
                // Display error message
                displayError(message.error);
                break;
            default:
                console.warn('Unknown message type:', message.type);
        }
    });

    // ============================================================================
    // Handler Functions
    // ============================================================================

    /**
     * Handle language change from UI
     * Requirement 3.1, 3.2: Switch language and load appropriate template
     */
    function handleLanguageChange(newLanguage) {
        if (!currentProblem) return;

        // Save current code before switching
        if (currentProblem && currentLanguage) {
            const state = vscode.getState() || {};
            const userCode = state.userCode || {};
            if (!userCode[currentProblem.id]) {
                userCode[currentProblem.id] = {};
            }
            userCode[currentProblem.id][currentLanguage] = currentCode;
            vscode.setState({ ...state, userCode });
        }

        // Notify extension of language change (extension will send back the code)
        vscode.postMessage({
            command: 'changeLanguage',
            data: { language: newLanguage }
        });
    }

    /**
     * Handle language changed message from extension
     * Requirement 10.2: Handle messages from extension to update UI
     */
    function handleLanguageChanged(language, code) {
        if (!language) return;

        currentLanguage = language;
        elements.languageSelect.value = language;

        if (code !== undefined) {
            currentCode = code;
            elements.codeEditor.value = code;
        }
    }

    /**
     * Handle code reset message from extension
     * Requirement 10.2: Handle messages from extension to update UI
     */
    function handleCodeReset(code, language) {
        if (code !== undefined) {
            currentCode = code;
            elements.codeEditor.value = code;
        }

        if (language) {
            currentLanguage = language;
            elements.languageSelect.value = language;
        }

        vscode.window.showInformationMessage('Code reset to template');
    }

    /**
     * Handle Run Code button click
     * Requirement 4.1: Execute code with test cases
     */
    function handleRunCode() {
        if (!currentProblem || !currentCode.trim()) {
            displayError('Please write some code before running.');
            return;
        }

        // Disable button during execution
        elements.runBtn.disabled = true;
        elements.submitBtn.disabled = true;
        elements.runBtn.innerHTML = '<span class="btn-icon">⏳</span><span class="btn-text">Running...</span>';

        // Clear previous results
        elements.testOutput.innerHTML = '<div class="loading">Executing code</div>';
        elements.testTabs.innerHTML = '';

        // Send execution request to extension
        vscode.postMessage({
            command: 'runCode',
            data: {
                language: currentLanguage,
                code: currentCode,
                problemId: currentProblem.id
            }
        });
    }

    /**
     * Handle Reset Code button click
     * Requirement 3.2: Reset to original template
     */
    function handleResetCode() {
        if (!currentProblem) return;

        if (confirm('Are you sure you want to reset your code? This cannot be undone.')) {
            currentCode = originalTemplates[currentLanguage] || '';
            elements.codeEditor.value = currentCode;

            // Clear saved code from state
            const state = vscode.getState() || {};
            if (state.userCode?.[currentProblem.id]) {
                delete state.userCode[currentProblem.id][currentLanguage];
                vscode.setState(state);
            }

            // Notify extension
            vscode.postMessage({
                command: 'resetCode',
                data: {
                    language: currentLanguage,
                    problemId: currentProblem.id
                }
            });
        }
    }

    /**
     * Handle problem navigation
     * Requirement 8.3: Navigate between problems
     */
    function handleNavigateProblem(direction) {
        vscode.postMessage({
            command: 'navigateProblem',
            data: { direction }
        });
    }

    // ============================================================================
    // UI Rendering Functions
    // ============================================================================

    /**
     * Load and display a problem
     * Requirement 10.1: Implement problem data rendering
     */
    function loadProblem(problem, language, code) {
        if (!problem) return;

        currentProblem = problem;
        originalTemplates = problem.templates;

        // Update language if provided
        if (language) {
            currentLanguage = language;
            elements.languageSelect.value = language;
        }

        // Update header
        elements.problemTitle.textContent = `${problem.title}`;
        elements.difficultyBadge.textContent = problem.difficulty;
        elements.difficultyBadge.className = `difficulty-badge ${problem.difficulty.toLowerCase()}`;

        // Render description
        renderDescription(problem);

        // Render examples
        renderExamples(problem.examples);

        // Render constraints
        renderConstraints(problem.constraints);

        // Load code (from message or fallback to template)
        if (code !== undefined) {
            currentCode = code;
        } else {
            currentCode = originalTemplates[currentLanguage] || '';
        }

        elements.codeEditor.value = currentCode;

        // Clear test results
        elements.testTabs.innerHTML = '';
        elements.testOutput.innerHTML = '<div class="output-placeholder"><p>Run your code to see test results</p></div>';
        testResults = [];
    }

    /**
     * Render problem description
     */
    function renderDescription(problem) {
        elements.descriptionContent.innerHTML = `<p>${escapeHtml(problem.description).replace(/\n/g, '</p><p>')}</p>`;
    }

    /**
     * Render examples section
     */
    function renderExamples(examples) {
        if (!examples || examples.length === 0) {
            elements.examplesSection.innerHTML = '';
            return;
        }

        let html = '<h4>Examples</h4>';
        examples.forEach((example, index) => {
            html += `
                <div class="example-item">
                    <strong>Example ${index + 1}:</strong>
                    <pre><strong>Input:</strong> ${escapeHtml(example.input)}</pre>
                    <pre><strong>Output:</strong> ${escapeHtml(example.output)}</pre>
                    ${example.explanation ? `<pre><strong>Explanation:</strong> ${escapeHtml(example.explanation)}</pre>` : ''}
                </div>
            `;
        });

        elements.examplesSection.innerHTML = html;
    }

    /**
     * Render constraints section
     */
    function renderConstraints(constraints) {
        if (!constraints || constraints.length === 0) {
            elements.constraintsSection.innerHTML = '';
            return;
        }

        let html = '<h4>Constraints</h4><ul>';
        constraints.forEach(constraint => {
            html += `<li>${escapeHtml(constraint)}</li>`;
        });
        html += '</ul>';

        elements.constraintsSection.innerHTML = html;
    }

    /**
     * Display execution results
     * Requirement 4.3, 10.3: Display execution results with pass/fail icons
     */
    function displayExecutionResults(result) {
        // Re-enable buttons
        elements.runBtn.disabled = false;
        elements.submitBtn.disabled = false;
        elements.runBtn.innerHTML = '<span class="btn-icon">▶</span><span class="btn-text">Run Code</span>';

        // Handle placeholder response (before Code Runner is implemented)
        if (result && result.message) {
            elements.testOutput.innerHTML = `
                <div class="info-message">
                    <p>${escapeHtml(result.message)}</p>
                </div>
            `;
            return;
        }

        if (!result || !result.testResults) {
            displayError('No results received from execution.');
            return;
        }

        testResults = result.testResults;
        activeTestTab = 0;

        // Render test case tabs with pass/fail icons
        renderTestTabs(result.testResults);

        // Display first test result
        if (result.testResults.length > 0) {
            displayTestResult(0);
        }

        // Show summary
        const summary = `${result.totalPassed}/${result.testResults.length} test cases passed`;
        console.log(summary);
    }

    /**
     * Render test case tabs
     * Requirement 10.2, 10.3: Display pass/fail icons for test cases
     */
    function renderTestTabs(results) {
        elements.testTabs.innerHTML = '';

        results.forEach((result, index) => {
            const tab = document.createElement('button');
            tab.className = 'test-tab';
            
            // Add status class based on test result
            if (result.status === 'passed') {
                tab.classList.add('passed');
            } else if (result.status === 'failed') {
                tab.classList.add('failed');
            } else if (result.status === 'error') {
                tab.classList.add('error');
            } else if (result.status === 'tle') {
                tab.classList.add('tle');
            } else if (result.status === 'mle') {
                tab.classList.add('mle');
            }

            // Add active class to first tab
            if (index === 0) {
                tab.classList.add('active');
            }

            // Add status icon (Requirement 10.2: pass/fail icons)
            const icon = result.status === 'passed' ? '✓' : '✗';
            tab.innerHTML = `<span class="status-icon">${icon}</span>Case ${index + 1}`;

            // Add click handler for tab switching
            tab.addEventListener('click', () => {
                switchTestTab(index);
            });

            elements.testTabs.appendChild(tab);
        });
    }

    /**
     * Switch active test tab
     * Requirement 4.1: Test case tab switching
     */
    function switchTestTab(index) {
        if (index < 0 || index >= testResults.length) return;

        activeTestTab = index;

        // Update tab active states
        const tabs = elements.testTabs.querySelectorAll('.test-tab');
        tabs.forEach((tab, i) => {
            if (i === index) {
                tab.classList.add('active');
            } else {
                tab.classList.remove('active');
            }
        });

        // Display selected test result
        displayTestResult(index);
    }

    /**
     * Display a single test result
     * Requirement 10.3, 10.4: Display execution results with pass/fail icons and runtime/memory statistics
     */
    function displayTestResult(index) {
        const result = testResults[index];
        if (!result) return;

        const isPassed = result.status === 'passed';
        const statusClass = isPassed ? 'passed' : 'failed';
        const statusIcon = isPassed ? '✓' : '✗';
        const statusText = getStatusText(result.status);

        let html = `
            <div class="test-result">
                <div class="result-status ${statusClass}">
                    <span class="icon">${statusIcon}</span>
                    <span>${statusText}</span>
                </div>
                
                <div class="result-details">
                    <div class="detail-row">
                        <div class="detail-label">Input:</div>
                        <div class="detail-value"><pre>${formatValue(result.input)}</pre></div>
                    </div>
                    
                    <div class="detail-row">
                        <div class="detail-label">Expected Output:</div>
                        <div class="detail-value"><pre>${formatValue(result.expectedOutput)}</pre></div>
                    </div>
                    
                    <div class="detail-row">
                        <div class="detail-label">Actual Output:</div>
                        <div class="detail-value"><pre>${formatValue(result.actualOutput)}</pre></div>
                    </div>
                </div>
                
                <div class="result-metrics">
                    <div class="metric">
                        <span class="metric-label">Runtime:</span>
                        <span class="metric-value">${result.runtime || 0}ms</span>
                    </div>
                    <div class="metric">
                        <span class="metric-label">Memory:</span>
                        <span class="metric-value">${formatMemory(result.memory || 0)}</span>
                    </div>
                </div>
        `;

        // Add error message if present
        if (result.error) {
            html += `
                <div class="error-message">
                    <strong>Error:</strong>
                    <pre>${escapeHtml(result.error)}</pre>
                </div>
            `;
        }

        html += '</div>';

        elements.testOutput.innerHTML = html;
    }

    /**
     * Get human-readable status text
     */
    function getStatusText(status) {
        const statusMap = {
            'passed': 'Passed',
            'failed': 'Failed',
            'error': 'Runtime Error',
            'tle': 'Time Limit Exceeded',
            'mle': 'Memory Limit Exceeded'
        };
        return statusMap[status] || 'Unknown';
    }

    /**
     * Format value for display
     */
    function formatValue(value) {
        if (value === null) return 'null';
        if (value === undefined) return 'undefined';
        if (typeof value === 'string') return escapeHtml(value);
        return escapeHtml(JSON.stringify(value, null, 2));
    }

    /**
     * Format memory size
     */
    function formatMemory(bytes) {
        if (bytes < 1024) return `${bytes}B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)}KB`;
        return `${(bytes / (1024 * 1024)).toFixed(2)}MB`;
    }

    /**
     * Display error message
     */
    function displayError(errorMessage) {
        elements.testOutput.innerHTML = `
            <div class="error-message">
                <pre>${escapeHtml(errorMessage)}</pre>
            </div>
        `;

        // Re-enable buttons if they were disabled
        elements.runBtn.disabled = false;
        elements.submitBtn.disabled = false;
        elements.runBtn.innerHTML = '<span class="btn-icon">▶</span><span class="btn-text">Run Code</span>';
    }

    /**
     * Handle runtime status updates
     */
    function handleRuntimeStatus(runtimes) {
        // This could be used to show warnings if a runtime is not installed
        // For now, we'll just log it
        console.log('Runtime status:', runtimes);
    }

    /**
     * Escape HTML to prevent XSS
     */
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // ============================================================================
    // Initialization
    // ============================================================================

    /**
     * Initialize the webview
     * Requirement 10.1: Set up message passing from webview to extension
     */
    function init() {
        // Restore state if available
        const state = vscode.getState();
        if (state) {
            currentLanguage = state.currentLanguage || 'python';
            elements.languageSelect.value = currentLanguage;
        }

        // Request initial problem load (will load first problem)
        vscode.postMessage({
            command: 'navigateProblem',
            data: { direction: 'next' }
        });
    }

    // Start the application
    init();

})();
