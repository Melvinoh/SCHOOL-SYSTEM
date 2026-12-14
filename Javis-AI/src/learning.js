export class MemoryLearner {
    constructor(agent) {
        this.agent = agent;
    }

    extractFacts(message) {
        const text = String(message).trim();

        const patterns = [
            /my name is ([^.!?\n]+)/i,
            /my project is called ([^.!?\n]+)/i,
            /my project is ([^.!?\n]+)/i,
            /i prefer ([^.!?\n]+)/i,
            /i am learning ([^.!?\n]+)/i,
            /i'm learning ([^.!?\n]+)/i,
            /my goal is ([^.!?\n]+)/i,
            /remember that ([^.!?\n]+)/i
        ];

        const facts = [];

        for (const pattern of patterns) {
            const match = text.match(pattern);

            if (match?.[1]) {
                facts.push(match[1].trim());
            }
        }

        return [...new Set(facts)];
    }

    async learnFromMessage(message) {
        const facts = this.extractFacts(message);
        const existing = await this.agent.getLongTermMemory();
        const saved = [];

        for (const fact of facts) {
            const duplicate = existing.some(item =>
                item.role === "memory" &&
                item.content.trim().toLowerCase() ===
                fact.trim().toLowerCase()
            );

            if (!duplicate) {
                await this.agent.rememberLongTerm("memory", fact);
                saved.push(fact);

                existing.push({
                    role: "memory",
                    content: fact
                });
            }
        }

        return saved;
    }

    async recall(question) {
        const memories = await this.agent.getLongTermMemory();

        const normalizedQuestion = String(question)
            .toLowerCase()
            .replace(/[^a-z0-9\s]/g, " ");

        const words = normalizedQuestion
            .split(/\s+/)
            .filter(word => word.length > 1);

        const stopWords = new Set([
            "what", "is", "the", "my", "a", "an",
            "i", "am", "do", "does", "tell", "me",
            "about", "please", "called", "name",
            "can", "you", "which", "who", "how",
            "was", "are", "this", "that"
        ]);

        const keywords = words.filter(word =>
            !stopWords.has(word)
        );

        const results = memories
            .filter(item => item.role === "memory")
            .map(item => {
                const content = item.content.toLowerCase();

                let score = 0;

                for (const word of keywords) {
                    if (content.includes(word)) {
                        score += 2;
                    }
                }

                if (
                    keywords.includes("programming") ||
                    keywords.includes("language")
                ) {
                    if (
                        content.includes("javascript") ||
                        content.includes("python") ||
                        content.includes("java")
                    ) {
                        score += 3;
                    }
                }

                if (
                    keywords.includes("project") ||
                    keywords.includes("called")
                ) {
                    if (content.includes("scratch-ai")) {
                        score += 3;
                    }
                }

                return { ...item, score };
            })
            .filter(item => item.score > 0)
            .sort((a, b) => b.score - a.score);

        return results.map(({ score, ...item }) => item);
    }
}
