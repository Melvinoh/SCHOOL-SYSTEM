export class ProgrammingExerciseEngine {
    constructor() {
        this.activeExercise = null;

        this.exercises = {
            "javascript:javascript variables": {
                language: "JavaScript",
                topic: "JavaScript variables",
                prompt: "Create a variable named age with the value 20, then print it using console.log().",
                starter: "let age = 20;\n// Print age here",
                checks: [
                    {
                        label: "Declares age with value 20",
                        pattern: /(?:let|const|var)\s+age\s*=\s*20\b/
                    },
                    {
                        label: "Prints age",
                        pattern: /console\.log\s*\(\s*age\s*\)/
                    }
                ],
                solution: "let age = 20;\nconsole.log(age);"
            },

            "javascript:javascript functions": {
                language: "JavaScript",
                topic: "JavaScript functions",
                prompt: "Create a function named add that accepts two numbers and returns their sum.",
                starter: "function add(a, b) {\n    // Your code here\n}",
                checks: [
                    {
                        label: "Defines the add function",
                        pattern: /function\s+add\s*\(\s*a\s*,\s*b\s*\)/
                    },
                    {
                        label: "Returns the sum",
                        pattern: /return\s+a\s*\+\s*b\s*;?/
                    }
                ],
                solution: "function add(a, b) {\n    return a + b;\n}"
            },

            "javascript:javascript loops": {
                language: "JavaScript",
                topic: "JavaScript loops",
                prompt: "Write a for loop that prints the numbers from 0 to 4.",
                starter: "for (let i = 0; i < 5; i++) {\n    // Your code here\n}",
                checks: [
                    {
                        label: "Uses a for loop",
                        pattern: /for\s*\(/
                    },
                    {
                        label: "Prints the loop variable",
                        pattern: /console\.log\s*\(\s*i\s*\)/
                    }
                ],
                solution: "for (let i = 0; i < 5; i++) {\n    console.log(i);\n}"
            },

            "python:python variables": {
                language: "Python",
                topic: "Python variables",
                prompt: "Create a variable named age with the value 20, then print it.",
                starter: "age = 20\n# Print age here",
                checks: [
                    {
                        label: "Creates age with value 20",
                        pattern: /^\s*age\s*=\s*20\s*$/m
                    },
                    {
                        label: "Prints age",
                        pattern: /print\s*\(\s*age\s*\)/
                    }
                ],
                solution: "age = 20\nprint(age)"
            },

            "python:python functions": {
                language: "Python",
                topic: "Python functions",
                prompt: "Create a function named add that accepts two numbers and returns their sum.",
                starter: "def add(a, b):\n    # Your code here",
                checks: [
                    {
                        label: "Defines the add function",
                        pattern: /def\s+add\s*\(\s*a\s*,\s*b\s*\)\s*:/
                    },
                    {
                        label: "Returns the sum",
                        pattern: /return\s+a\s*\+\s*b/
                    }
                ],
                solution: "def add(a, b):\n    return a + b"
            },

            "php:php variables": {
                language: "PHP",
                topic: "PHP variables",
                prompt: "Create a variable named age with the value 20, then print it using echo.",
                starter: "<?php\n// Your code here\n?>",
                checks: [
                    {
                        label: "Creates age with value 20",
                        pattern: /\$age\s*=\s*20\s*;/
                    },
                    {
                        label: "Prints age",
                        pattern: /echo\s+\$age\s*;/
                    }
                ],
                solution: "<?php\n$age = 20;\necho $age;\n?>"
            }
        };
    }

    create(language, topic) {
        const key = `${language}:${topic}`.toLowerCase();
        const exercise = this.exercises[key];

        if (!exercise) {
            return null;
        }

        this.activeExercise = exercise;

        return `PROGRAMMING EXERCISE

Language: ${exercise.language}
Topic: ${exercise.topic}

TASK:
${exercise.prompt}

STARTER CODE:
${exercise.starter}

Submit your completed code when ready. I'll check it and give you feedback.`;
    }

    checkAnswer(code) {
        if (!this.activeExercise) {
            return {
                success: false,
                message: "There is no active exercise. Ask me for an exercise first."
            };
        }

        const submitted = String(code);
        const checks = this.activeExercise.checks;

        const results = checks.map(check => ({
            label: check.label,
            passed: check.pattern.test(submitted)
        }));

        const passed = results.filter(result => result.passed).length;
        const total = results.length;
        const complete = passed === total;

        if (complete) {
            this.activeExercise = null;

            return {
                success: true,
                complete: true,
                message: `Excellent! You passed all ${total} checks.`,
                results
            };
        }

        return {
            success: true,
            complete: false,
            message: `You passed ${passed} out of ${total} checks. Keep trying!`,
            results,
            hint: "Review the task and check the requirements that did not pass."
        };
    }

    getSolution() {
        return this.activeExercise?.solution ?? null;
    }
}
