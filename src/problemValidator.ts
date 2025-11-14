/**
 * JSON Schema validator for problem files
 */

import Ajv, { ValidateFunction } from 'ajv';

/**
 * JSON Schema definition for problem files
 */
const problemSchema = {
    type: 'object',
    properties: {
        id: {
            type: 'string',
            pattern: '^[a-z0-9-]+$'
        },
        title: {
            type: 'string'
        },
        difficulty: {
            type: 'string',
            enum: ['Easy', 'Medium', 'Hard']
        },
        description: {
            type: 'string'
        },
        examples: {
            type: 'array',
            items: {
                type: 'object',
                properties: {
                    input: { type: 'string' },
                    output: { type: 'string' },
                    explanation: { type: 'string' }
                },
                required: ['input', 'output'],
                additionalProperties: false
            },
            minItems: 1
        },
        constraints: {
            type: 'array',
            items: { type: 'string' },
            minItems: 1
        },
        testCases: {
            type: 'array',
            items: {
                type: 'object',
                properties: {
                    input: {},
                    expectedOutput: {},
                    hidden: { type: 'boolean' }
                },
                required: ['input', 'expectedOutput'],
                additionalProperties: false
            },
            minItems: 1
        },
        templates: {
            type: 'object',
            properties: {
                python: { type: 'string' },
                java: { type: 'string' },
                cpp: { type: 'string' }
            },
            required: ['python', 'java', 'cpp'],
            additionalProperties: false
        }
    },
    required: ['id', 'title', 'difficulty', 'description', 'examples', 'constraints', 'testCases', 'templates'],
    additionalProperties: false
};

/**
 * Validator instance
 */
const ajv = new Ajv();
const validateProblem: ValidateFunction = ajv.compile(problemSchema);

/**
 * Validation result
 */
export interface ValidationResult {
    valid: boolean;
    errors?: string[];
}

/**
 * Validates a problem object against the JSON schema
 * @param problemData - The problem data to validate
 * @returns ValidationResult indicating if the problem is valid and any errors
 */
export function validateProblemData(problemData: any): ValidationResult {
    const valid = validateProblem(problemData);
    
    if (valid) {
        return { valid: true };
    }
    
    const errors = validateProblem.errors?.map(err => {
        const path = err.instancePath || 'root';
        return `${path}: ${err.message}`;
    }) || ['Unknown validation error'];
    
    return {
        valid: false,
        errors
    };
}

/**
 * Gets the JSON schema for problem files
 * @returns The JSON schema object
 */
export function getProblemSchema(): object {
    return problemSchema;
}
