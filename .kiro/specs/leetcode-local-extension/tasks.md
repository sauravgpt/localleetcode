# Implementation Plan

- [x] 1. Set up project structure and extension scaffolding
  - Initialize VS Code extension project with TypeScript using `yo code` generator
  - Configure package.json with extension metadata, activation events, and contribution points
  - Set up TypeScript configuration with strict mode and ES2020 target
  - Create directory structure: src/, problems/, guides/, webview/
  - _Requirements: 1.1, 1.2_

- [ ] 2. Implement Problem Manager component
  - [x] 2.1 Create Problem interface and data models
    - Define TypeScript interfaces for Problem, Example, TestCase, and related types
    - Create Language enum for Python, Java, C++
    - _Requirements: 2.5, 8.2_
  
  - [x] 2.2 Implement JSON schema validator
    - Create JSON schema definition for problem files
    - Implement validation function using ajv or similar library
    - _Requirements: 9.1, 9.4_
  
  - [x] 2.3 Build problem loader and manager
    - Implement file system scanning for problems directory
    - Create problem loading logic with validation
    - Add in-memory caching for loaded problems
    - Implement search and filter methods
    - _Requirements: 2.5, 8.2, 8.3, 9.3_

- [x] 3. Create sample problem files
  - [x] 3.1 Create Two Sum problem JSON
    - Write complete problem definition with description, examples, constraints
    - Add test cases with input/output pairs
    - Include code templates for Python, Java, and C++
    - _Requirements: 8.1, 9.1_
  
  - [x] 3.2 Create Valid Parentheses problem JSON
    - Write problem definition following the same schema
    - Add appropriate test cases and templates
    - _Requirements: 8.1, 9.1_

- [x] 4. Implement Language Detector component
  - [x] 4.1 Create runtime detection logic
    - Implement version check commands for Python, Java, C++
    - Parse command output to extract version information
    - Handle detection errors gracefully
    - Cache detection results
    - _Requirements: 6.1, 6.2, 6.3, 6.4_
  
  - [x] 4.2 Create setup guide markdown files
    - Write Python installation guide for Windows, macOS, Linux
    - Write Java installation guide for all platforms
    - Write C++ installation guide for all platforms
    - Include verification steps in each guide
    - _Requirements: 7.3, 7.4, 7.5_
  
  - [x] 4.3 Implement setup guide display functionality
    - Create method to open markdown files in VS Code editor
    - Add notification system for missing runtimes
    - Wire up "View Setup Guide" button to open appropriate guide
    - _Requirements: 6.5, 7.1, 7.2_

- [x] 5. Build Code Runner with resource limits
  - [x] 5.1 Create base execution infrastructure
    - Implement ExecutionRequest and ExecutionResult interfaces
    - Create child process spawning logic with timeout
    - Set up temporary file management for code execution
    - _Requirements: 4.2, 5.5_
  
  - [x] 5.2 Implement Python executor
    - Create Python code execution wrapper
    - Handle test case input/output serialization
    - Parse execution results and errors
    - _Requirements: 3.1, 4.2, 4.6_
  
  - [x] 5.3 Implement Java executor
    - Create Java compilation and execution logic
    - Handle classpath and temporary file management
    - Parse compilation errors and runtime output
    - _Requirements: 3.1, 4.2, 4.6_
  
  - [x] 5.4 Implement C++ executor
    - Create C++ compilation with g++ and execution logic
    - Handle binary output and cleanup
    - Parse compilation errors and runtime output
    - _Requirements: 3.1, 4.2, 4.6_
  
  - [x] 5.5 Add resource monitoring and limits
    - Implement timeout mechanism (5 seconds)
    - Add memory monitoring for Linux/macOS using /usr/bin/time
    - Add memory monitoring for Windows using PowerShell
    - Detect and report TLE and MLE conditions
    - _Requirements: 5.1, 5.2, 5.3, 5.4_
  
  - [x] 5.6 Implement test result aggregation
    - Run code against all test cases
    - Collect pass/fail status, runtime, and memory for each
    - Calculate overall execution result
    - Format error messages and stack traces
    - _Requirements: 4.3, 4.4, 4.5, 10.5_

- [ ] 6. Create webview UI components
  - [x] 6.1 Build HTML structure
    - Create main container with header, left panel, and right panel
    - Implement problem title and difficulty badge display
    - Add navigation buttons (prev, next, problem list)
    - Create description section for left panel
    - Build code section with language selector and editor area
    - Add action buttons (Run Code, Submit, Reset)
    - Create test results section with tabs
    - _Requirements: 1.4, 2.1, 2.2, 2.3, 2.4, 3.3, 4.1_
  
  - [x] 6.2 Implement CSS styling
    - Define CSS variables for VS Code theme integration
    - Style difficulty badges with appropriate colors (Easy: green, Medium: yellow, Hard: red)
    - Create flexbox layout for split-panel design
    - Style code editor textarea with monospace font
    - Design test result tabs and output display
    - Add hover effects and transitions
    - Ensure responsive layout
    - _Requirements: 1.4, 2.1_
  
  - [x] 6.3 Write JavaScript for UI interactivity
    - Implement language selector change handler
    - Add code editor input handling
    - Create button click handlers (Run, Submit, Reset)
    - Implement test case tab switching
    - Add problem navigation logic
    - _Requirements: 3.1, 3.2, 4.1, 8.3_
  
  - [x] 6.4 Implement VS Code webview messaging
    - Set up message passing from webview to extension
    - Handle messages from extension to update UI
    - Implement problem data rendering
    - Display execution results with pass/fail icons
    - Show runtime and memory statistics
    - _Requirements: 4.3, 10.1, 10.2, 10.3, 10.4_

- [ ] 7. Implement Webview Provider
  - [x] 7.1 Create webview view provider class
    - Implement vscode.WebviewViewProvider interface
    - Set up webview configuration with script and style URIs
    - Enable local resource loading
    - _Requirements: 1.2, 1.3_
  
  - [x] 7.2 Build message handling system
    - Create message handler for commands from webview
    - Implement handlers for: loadProblem, runCode, submitCode, resetCode, changeLanguage, navigateProblem
    - Add message sending method to communicate with webview
    - _Requirements: 3.2, 4.1, 8.5_
  
  - [x] 7.3 Implement state persistence
    - Save current problem ID to workspace state
    - Persist user code for each problem and language
    - Restore state when webview is recreated
    - _Requirements: 3.4, 3.5_
  
  - [x] 7.4 Wire up Code Runner integration
    - Connect "Run Code" command to Code Runner
    - Pass execution results back to webview
    - Handle execution errors and display in UI
    - _Requirements: 4.2, 4.3, 4.4, 4.5, 4.6_

- [x] 8. Implement Command Handler for quick search
  - [x] 8.1 Register command palette commands
    - Register "LeetCode: Search Problem" command
    - Add command to package.json contributions
    - Set up keyboard shortcut (Cmd/Ctrl+P)
    - _Requirements: 11.1, 11.2_
  
  - [x] 8.2 Create quick pick problem search
    - Implement quick pick menu with problem list
    - Format items with title, difficulty, and icons
    - Add fuzzy search filtering
    - Handle problem selection to load in webview
    - _Requirements: 11.3, 11.4, 11.5_

- [ ] 9. Implement extension activation and registration
  - [x] 9.1 Create extension entry point
    - Implement activate() function
    - Initialize Problem Manager with problems directory path
    - Run Language Detector on activation
    - Register webview view provider with activity bar
    - Register all command palette commands
    - Set up extension context subscriptions
    - _Requirements: 1.1, 6.1, 6.2, 6.3_
  
  - [x] 9.2 Configure package.json contributions
    - Add activity bar view container with custom icon
    - Define view for webview panel
    - Register commands with titles and categories
    - Set activation events (onView, onCommand)
    - _Requirements: 1.1, 1.2_
  
  - [x] 9.3 Implement deactivate() cleanup
    - Clean up temporary files
    - Dispose of subscriptions
    - _Requirements: 5.5_

- [x] 10. Create CONTRIBUTING.md documentation
  - Document problem JSON schema with examples
  - Explain how to add new problems to the extension
  - Provide guidelines for problem difficulty classification
  - Include instructions for testing new problems locally
  - _Requirements: 9.2_

- [ ] 11. End-to-end integration and polish
  - [ ] 11.1 Handle edge cases and error scenarios
    - Test with invalid problem JSON files
    - Verify behavior with missing language runtimes
    - Test with code that triggers TLE/MLE
    - Handle empty or malformed user code
    - _Requirements: 5.3, 5.4, 6.5, 9.5_
  
  - [ ] 11.2 Optimize performance
    - Ensure problem caching works correctly
    - Verify temporary file cleanup
    - Test webview state persistence
    - _Requirements: 3.4, 5.5_
  
  - [ ] 11.3 Manual testing verification
    - Test extension activation and activity bar icon display
    - Verify webview opens and displays problem correctly
    - Test language selector switches between Python, Java, C++
    - Validate code execution works for all three languages with sample solutions
    - Test resource limits by creating infinite loop (TLE) and memory-intensive code (MLE)
    - Verify test results display with pass/fail icons and correct output
    - Test command palette search (Cmd/Ctrl+P) and problem selection
    - Check problem navigation (prev/next buttons)
    - Test with missing language runtime to verify notification and setup guide
    - Verify code persistence when switching between problems
    - Confirm UI matches mockup design and is responsive
    - _Requirements: All_
