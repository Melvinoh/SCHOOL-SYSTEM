import { ProgrammingKnowledgeSearch } from "./programming/knowledge-search.js";
import { ProgrammingFollowUpResolver } from "./programming/follow-up-resolver.js";
import { ProgrammingLearningExamples } from "./programming/learning-examples.js";
import { ProgrammingExerciseEngine } from "./programming/exercise-engine.js";

export class ProgrammingResponder {
    constructor() {
        this.searcher = new ProgrammingKnowledgeSearch();
        this.followUps = new ProgrammingFollowUpResolver();
        this.examples = new ProgrammingLearningExamples();
        this.exerciseEngine = new ProgrammingExerciseEngine();
    }

    normalize(message) {
        return String(message)
            .trim()
            .toLowerCase()
            .replace(/\bht[.\s_-]*l\b/g, "html");
    }

    isProgrammingQuestion(message) {
        const text = this.normalize(message);

        return /\b(html|css|javascript|js|python|php|java|c\+\+|c#|sql|typescript|ruby|rust|go|kotlin|swift|programming|coding|code|node\.js|variable|function|loop|array|flexbox|grid)\b/i.test(text);
    }

    respond(message) {
        const text = this.normalize(message);

        if (
            this.exerciseEngine.activeExercise &&
            /(?:[;{}]|\\b(?:let|const|var|function|return|def|print|echo)\\b|\\$[a-z_])/i.test(String(message))
        ) {
            const result = this.exerciseEngine.checkAnswer(message);
            const details = result.results
                ? result.results.map(item =>
                    `${item.passed ? "PASS" : "NOT YET"}: ${item.label}`
                ).join("\\n")
                : "";

            return `${result.message}${details ? "\\n\\n" + details : ""}${result.hint ? "\\n\\nHint: " + result.hint : ""}`;
        }

        if (
            /^(to )?code[.!?]*$/.test(text) ||
            /^(i want to code|teach me coding|learn programming)[.!?]*$/.test(text)
        ) {
            return `I'd be happy to help you learn programming!

1. HTML builds web page structure.
2. CSS controls appearance and layout.
3. JavaScript makes web pages interactive.
4. Python is useful for backend development, automation and AI.
5. PHP is commonly used for server-side web development.

You can ask me about any of these languages, or about variables, functions and loops.`;
        }

        const followUp = this.followUps.resolve(text);

        if (followUp) {
            if (/\b(practice|exercise|quiz|test me)\b/i.test(text)) {
                return this.exerciseEngine.create(
                    followUp.language,
                    followUp.topic
                ) ?? this.examples.createExercise(
                    followUp.topic,
                    followUp.language
                );
            }

            if (/\b(example|examples)\b/i.test(text)) {
                const example = this.examples.getExample(
                    followUp.topic,
                    followUp.language
                );

                if (example) {
                    return `${followUp.topic} - Example

${example}

Try changing the values and observing what happens.`;
                }
            }

            return `Let's explore ${followUp.topic} in more detail.

${followUp.content}

Would you like a practical example or an exercise?`;
        }

        const results = this.searcher.search(text, 3);

        if (!results.length) return null;

        const best = results[0];

        if (best.score < 2) return null;

        this.followUps.remember(best);

        return `${best.topic} (${best.language})

${best.content}

Would you like an example or a small exercise on this topic?`;
    }
}
