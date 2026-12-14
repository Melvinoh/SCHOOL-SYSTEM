import { programmingKnowledge } from "./knowledge.js";

const synonyms = {
    store: ["variable", "save", "hold", "keep"],
    storing: ["variable", "save", "hold", "keep"],
    information: ["data", "value"],
    data: ["information", "value"],
    reusable: ["function"],
    repeat: ["loop", "iteration"],
    repeating: ["loop", "iteration"],
    arrangement: ["layout"],
    arrange: ["layout"],
    appearance: ["style", "design"],
    styling: ["style", "design"],
    website: ["html", "css", "javascript"],
    web: ["html", "css", "javascript"],
    interaction: ["javascript", "interactive"],
    alignment: ["flexbox", "grid"],
    backend: ["php", "python", "server"],
    server: ["backend", "php", "python"],
    iteration: ["loop", "repeat"]
};

function tokenize(text) {
    const words = String(text)
        .toLowerCase()
        .match(/[a-z0-9+#.]+/g) ?? [];

    const expanded = new Set(words);

    for (const word of words) {
        for (const synonym of synonyms[word] ?? []) {
            expanded.add(synonym);
        }
    }

    return expanded;
}

export class ProgrammingKnowledgeSearch {
    search(question, limit = 3) {
        const query = String(question).toLowerCase();
        const queryWords = tokenize(query);

        const results = programmingKnowledge.map(item => {
            const topicWords = tokenize(item.topic);
            const keywordWords = tokenize(item.keywords.join(" "));
            const contentWords = tokenize(item.content);
            const language = item.language.toLowerCase();

            let score = 0;

            if (query.includes(language) && language !== "general") {
                score += 5;
            }

            for (const word of queryWords) {
                if (topicWords.has(word)) score += 3;
                if (keywordWords.has(word)) score += 2;
                if (contentWords.has(word)) score += 0.5;
            }

            for (const keyword of item.keywords) {
                if (query.includes(keyword.toLowerCase())) {
                    score += 4;
                }
            }

            return { ...item, score };
        });

        return results
            .filter(item => item.score >= 3)
            .sort((a, b) => b.score - a.score)
            .slice(0, limit);
    }
}
