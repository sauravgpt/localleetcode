/**
 * Language Detector - Detects installed language runtimes
 * Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 7.1, 7.2
 */

import * as vscode from 'vscode';
import { exec } from 'child_process';
import { promisify } from 'util';
import { Language, RuntimeInfo } from './types';

const execAsync = promisify(exec);

/**
 * Detects installed language runtimes and provides setup guidance
 */
export class LanguageDetector {
    private runtimeCache: Map<Language, RuntimeInfo> = new Map();
    private detectionComplete: boolean = false;

    /**
     * Detect all language runtimes
     * @returns Map of language to runtime information
     */
    async detectAll(): Promise<Map<Language, RuntimeInfo>> {
        console.log('Detecting language runtimes...');

        const pythonInfo = await this.detectPython();
        const javaInfo = await this.detectJava();
        const cppInfo = await this.detectCpp();

        this.runtimeCache.set(Language.Python, pythonInfo);
        this.runtimeCache.set(Language.Java, javaInfo);
        this.runtimeCache.set(Language.Cpp, cppInfo);

        this.detectionComplete = true;

        // Log detection results
        console.log('Language detection complete:');
        console.log(`  Python: ${pythonInfo.installed ? pythonInfo.version : 'Not found'}`);
        console.log(`  Java: ${javaInfo.installed ? javaInfo.version : 'Not found'}`);
        console.log(`  C++: ${cppInfo.installed ? cppInfo.version : 'Not found'}`);

        return this.runtimeCache;
    }

    /**
     * Detect Python installation
     * Requirements: 6.1
     */
    async detectPython(): Promise<RuntimeInfo> {
        try {
            // Try python3 first, then python
            let result;
            try {
                result = await execAsync('python3 --version');
            } catch {
                result = await execAsync('python --version');
            }

            const version = result.stdout.trim() || result.stderr.trim();
            return {
                installed: true,
                version: version,
                path: 'python3' // or 'python'
            };
        } catch (error) {
            return {
                installed: false,
                error: error instanceof Error ? error.message : 'Python not found'
            };
        }
    }

    /**
     * Detect Java installation
     * Requirements: 6.2
     */
    async detectJava(): Promise<RuntimeInfo> {
        try {
            // Check both java and javac
            const javaResult = await execAsync('java --version');
            const javacResult = await execAsync('javac --version');

            const javaVersion = javaResult.stdout.trim() || javaResult.stderr.trim();
            const javacVersion = javacResult.stdout.trim() || javacResult.stderr.trim();

            return {
                installed: true,
                version: `${javaVersion.split('\n')[0]}, ${javacVersion}`,
                path: 'java'
            };
        } catch (error) {
            return {
                installed: false,
                error: error instanceof Error ? error.message : 'Java or javac not found'
            };
        }
    }

    /**
     * Detect C++ installation
     * Requirements: 6.3
     */
    async detectCpp(): Promise<RuntimeInfo> {
        try {
            const result = await execAsync('g++ --version');
            const version = result.stdout.trim().split('\n')[0];

            return {
                installed: true,
                version: version,
                path: 'g++'
            };
        } catch (error) {
            return {
                installed: false,
                error: error instanceof Error ? error.message : 'g++ not found'
            };
        }
    }

    /**
     * Get runtime information for a specific language
     * Requirements: 6.4
     */
    getRuntimeInfo(language: Language): RuntimeInfo | undefined {
        return this.runtimeCache.get(language);
    }

    /**
     * Check if a specific language runtime is installed
     */
    isInstalled(language: Language): boolean {
        const info = this.runtimeCache.get(language);
        return info?.installed ?? false;
    }

    /**
     * Show notification for missing runtime with setup guide option
     * Requirements: 6.5, 7.1, 7.2
     */
    async notifyMissingRuntime(language: Language, extensionUri: vscode.Uri): Promise<void> {
        const languageName = this.getLanguageName(language);
        const message = `${languageName} runtime not detected. Would you like to view the setup guide?`;

        const action = await vscode.window.showWarningMessage(
            message,
            'View Setup Guide',
            'Dismiss'
        );

        if (action === 'View Setup Guide') {
            this.showSetupGuide(language, extensionUri);
        }
    }

    /**
     * Open setup guide for a specific language
     * Requirements: 7.2, 7.3, 7.4, 7.5
     */
    async showSetupGuide(language: Language, extensionUri: vscode.Uri): Promise<void> {
        const guideFileName = this.getSetupGuideFileName(language);
        const guideUri = vscode.Uri.joinPath(extensionUri, 'guides', guideFileName);

        try {
            const doc = await vscode.workspace.openTextDocument(guideUri);
            await vscode.window.showTextDocument(doc, {
                preview: false,
                viewColumn: vscode.ViewColumn.One
            });
        } catch (error) {
            vscode.window.showErrorMessage(
                `Failed to open setup guide: ${error instanceof Error ? error.message : 'Unknown error'}`
            );
        }
    }

    /**
     * Get the setup guide file name for a language
     */
    private getSetupGuideFileName(language: Language): string {
        switch (language) {
            case Language.Python:
                return 'python-setup.md';
            case Language.Java:
                return 'java-setup.md';
            case Language.Cpp:
                return 'cpp-setup.md';
            default:
                return 'README.md';
        }
    }

    /**
     * Get the display name for a language
     */
    private getLanguageName(language: Language): string {
        switch (language) {
            case Language.Python:
                return 'Python';
            case Language.Java:
                return 'Java';
            case Language.Cpp:
                return 'C++';
            default:
                return language;
        }
    }

    /**
     * Check if detection has been completed
     */
    isDetectionComplete(): boolean {
        return this.detectionComplete;
    }
}
