import * as vscode from 'vscode';
import * as path from 'path';
import { ProblemManager } from './problemManager';
import { LeetCodeWebviewProvider } from './webviewProvider';
import { LanguageDetector } from './languageDetector';

// Global references for cleanup during deactivation
let webviewProvider: LeetCodeWebviewProvider | undefined;

/**
 * Extension activation function
 * Called when the extension is activated
 * Requirements: 1.1, 6.1, 6.2, 6.3
 */
export function activate(context: vscode.ExtensionContext) {
    console.log('LeetCode Local extension is now active');

    // Initialize Problem Manager with problems directory path
    // Requirement: 1.1
    const problemsPath = path.join(context.extensionPath, 'problems');
    const problemManager = new ProblemManager(problemsPath);
    
    // Load problems asynchronously
    problemManager.loadProblems().then(problems => {
        console.log(`Loaded ${problems.length} problems`);
        
        // Load first problem if available
        if (problems.length > 0 && webviewProvider) {
            webviewProvider.loadProblem(problems[0].id);
        }
    }).catch(error => {
        console.error('Failed to load problems:', error);
        vscode.window.showErrorMessage('Failed to load problems');
    });

    // Initialize and run Language Detector on activation
    // Requirements: 6.1, 6.2, 6.3
    const languageDetector = new LanguageDetector();
    languageDetector.detectAll().then(() => {
        console.log('Language runtime detection complete');
        
        // Optionally notify about missing runtimes
        // (notifications will be shown when user tries to use a language)
    }).catch(error => {
        console.error('Failed to detect language runtimes:', error);
    });
    
    // Register webview view provider with activity bar
    // Requirement: 1.1, 3.4, 3.5
    webviewProvider = new LeetCodeWebviewProvider(
        context.extensionUri,
        problemManager,
        languageDetector,
        context
    );
    
    context.subscriptions.push(
        vscode.window.registerWebviewViewProvider(
            LeetCodeWebviewProvider.viewType,
            webviewProvider
        )
    );
    
    // Register all command palette commands
    // Requirement: 11.1, 11.2
    
    // Command: Search Problem
    const searchProblemCommand = vscode.commands.registerCommand(
        'leetcodeLocal.searchProblem',
        async () => {
            // Get all problems
            const problems = problemManager.getAllProblems();
            
            if (problems.length === 0) {
                vscode.window.showInformationMessage('No problems available');
                return;
            }
            
            // Create quick pick items
            const items = problems.map(problem => ({
                label: `${getDifficultyIcon(problem.difficulty)} ${problem.title}`,
                description: `[${problem.difficulty}]`,
                detail: problem.id,
                problem: problem
            }));
            
            // Show quick pick menu
            const selected = await vscode.window.showQuickPick(items, {
                placeHolder: 'Search for a problem...',
                matchOnDescription: true,
                matchOnDetail: true
            });
            
            if (selected && webviewProvider) {
                webviewProvider.loadProblem(selected.problem.id);
                // Focus on the webview
                vscode.commands.executeCommand('leetcodeLocal.problemView.focus');
            }
        }
    );
    
    context.subscriptions.push(searchProblemCommand);
    
    console.log('Extension activation complete. Subscriptions:', context.subscriptions.length);
}

/**
 * Get difficulty icon for quick pick display
 */
function getDifficultyIcon(difficulty: string): string {
    switch (difficulty) {
        case 'Easy':
            return '🟢';
        case 'Medium':
            return '🟡';
        case 'Hard':
            return '🔴';
        default:
            return '⚪';
    }
}

/**
 * Extension deactivation function
 * Called when the extension is deactivated
 * Requirement: 5.5
 */
export function deactivate() {
    console.log('LeetCode Local extension is now deactivating');
    
    // Clean up temporary files created by CodeRunner
    // The CodeRunner instances are created within the webviewProvider
    // and will be cleaned up when the webview is disposed
    if (webviewProvider) {
        try {
            // Trigger cleanup of any CodeRunner instances
            webviewProvider.cleanup();
            console.log('Cleaned up webview provider resources');
        } catch (error) {
            console.error('Error during webview provider cleanup:', error);
        }
    }
    
    // Note: VS Code automatically disposes of all subscriptions registered
    // in context.subscriptions, so we don't need to manually dispose them here.
    // This includes:
    // - Registered commands
    // - Webview view providers
    // - Event listeners
    
    console.log('LeetCode Local extension deactivation complete');
}
