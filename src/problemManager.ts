/**
 * Problem Manager - Loads, validates, and manages problem data
 */

import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';
import { Problem } from './types';
import { validateProblemData } from './problemValidator';

/**
 * Manages loading, caching, and searching of problems
 */
export class ProblemManager {
    private problems: Map<string, Problem> = new Map();
    private problemsPath: string;
    private loaded: boolean = false;

    /**
     * Creates a new ProblemManager
     * @param problemsPath - Path to the problems directory
     */
    constructor(problemsPath: string) {
        this.problemsPath = problemsPath;
    }

    /**
     * Loads all problems from the problems directory
     * @returns Promise resolving to array of loaded problems
     */
    async loadProblems(): Promise<Problem[]> {
        this.problems.clear();
        this.loaded = false;

        try {
            // Check if problems directory exists
            if (!fs.existsSync(this.problemsPath)) {
                vscode.window.showErrorMessage(
                    `Problems directory not found: ${this.problemsPath}`
                );
                return [];
            }

            // Read all files in the problems directory
            const files = fs.readdirSync(this.problemsPath);
            const jsonFiles = files.filter(file => file.endsWith('.json'));

            if (jsonFiles.length === 0) {
                vscode.window.showWarningMessage(
                    'No problem files found in problems directory'
                );
                return [];
            }

            // Load and validate each problem file
            const loadedProblems: Problem[] = [];
            for (const file of jsonFiles) {
                const filePath = path.join(this.problemsPath, file);
                try {
                    const problem = await this.loadProblemFile(filePath);
                    if (problem) {
                        this.problems.set(problem.id, problem);
                        loadedProblems.push(problem);
                    }
                } catch (error) {
                    console.error(`Failed to load problem file ${file}:`, error);
                    vscode.window.showErrorMessage(
                        `Failed to load problem file ${file}: ${error instanceof Error ? error.message : 'Unknown error'}`
                    );
                }
            }

            this.loaded = true;
            console.log(`Loaded ${loadedProblems.length} problems`);
            return loadedProblems;
        } catch (error) {
            console.error('Error loading problems:', error);
            vscode.window.showErrorMessage(
                `Error loading problems: ${error instanceof Error ? error.message : 'Unknown error'}`
            );
            return [];
        }
    }

    /**
     * Loads and validates a single problem file
     * @param filePath - Path to the problem JSON file
     * @returns Promise resolving to Problem or null if invalid
     */
    private async loadProblemFile(filePath: string): Promise<Problem | null> {
        try {
            const fileContent = fs.readFileSync(filePath, 'utf-8');
            const problemData = JSON.parse(fileContent);

            // Validate against schema
            const validationResult = validateProblemData(problemData);
            if (!validationResult.valid) {
                console.error(`Invalid problem file ${filePath}:`, validationResult.errors);
                vscode.window.showErrorMessage(
                    `Invalid problem file ${path.basename(filePath)}: ${validationResult.errors?.join(', ')}`
                );
                return null;
            }

            return problemData as Problem;
        } catch (error) {
            if (error instanceof SyntaxError) {
                throw new Error(`Invalid JSON in file: ${error.message}`);
            }
            throw error;
        }
    }

    /**
     * Gets a problem by its ID
     * @param id - The problem ID
     * @returns The problem or undefined if not found
     */
    getProblem(id: string): Problem | undefined {
        return this.problems.get(id);
    }

    /**
     * Gets all loaded problems
     * @returns Array of all problems
     */
    getAllProblems(): Problem[] {
        return Array.from(this.problems.values());
    }

    /**
     * Searches problems by title or ID
     * @param query - Search query string
     * @returns Array of matching problems
     */
    searchProblems(query: string): Problem[] {
        if (!query || query.trim() === '') {
            return this.getAllProblems();
        }

        const lowerQuery = query.toLowerCase().trim();
        return this.getAllProblems().filter(problem => {
            const titleMatch = problem.title.toLowerCase().includes(lowerQuery);
            const idMatch = problem.id.toLowerCase().includes(lowerQuery);
            return titleMatch || idMatch;
        });
    }

    /**
     * Filters problems by difficulty
     * @param difficulty - The difficulty level to filter by
     * @returns Array of problems matching the difficulty
     */
    filterByDifficulty(difficulty: 'Easy' | 'Medium' | 'Hard'): Problem[] {
        return this.getAllProblems().filter(problem => problem.difficulty === difficulty);
    }

    /**
     * Gets the total number of loaded problems
     * @returns Number of problems
     */
    getProblemCount(): number {
        return this.problems.size;
    }

    /**
     * Checks if problems have been loaded
     * @returns True if problems are loaded
     */
    isLoaded(): boolean {
        return this.loaded;
    }

    /**
     * Gets a problem by index (for navigation)
     * @param index - Zero-based index
     * @returns The problem at the index or undefined
     */
    getProblemByIndex(index: number): Problem | undefined {
        const problems = this.getAllProblems();
        if (index >= 0 && index < problems.length) {
            return problems[index];
        }
        return undefined;
    }

    /**
     * Gets the index of a problem by its ID
     * @param id - The problem ID
     * @returns The index or -1 if not found
     */
    getProblemIndex(id: string): number {
        const problems = this.getAllProblems();
        return problems.findIndex(problem => problem.id === id);
    }

    /**
     * Gets the next problem after the given ID
     * @param currentId - Current problem ID
     * @returns Next problem or undefined if at end
     */
    getNextProblem(currentId: string): Problem | undefined {
        const currentIndex = this.getProblemIndex(currentId);
        if (currentIndex === -1) {
            return undefined;
        }
        return this.getProblemByIndex(currentIndex + 1);
    }

    /**
     * Gets the previous problem before the given ID
     * @param currentId - Current problem ID
     * @returns Previous problem or undefined if at start
     */
    getPreviousProblem(currentId: string): Problem | undefined {
        const currentIndex = this.getProblemIndex(currentId);
        if (currentIndex === -1) {
            return undefined;
        }
        return this.getProblemByIndex(currentIndex - 1);
    }
}

