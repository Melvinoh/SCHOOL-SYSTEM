export class AnswerBuilder {
    constructor(options = {}) {
        this.maxPassages = options.maxPassages ?? 5;
        this.minimumScore = options.minimumScore ?? 0.12;
    }

    build(retrieval) {
        if (!retrieval || !Array.isArray(retrieval.passages)) {
            return this.unknownAnswer();
        }

        const passages = retrieval.passages
            .filter(item =>
                typeof item.text === "string" &&
                item.text.trim() &&
                Number.isFinite(item.score) &&
                item.score >= this.minimumScore
            )
            .sort((a, b) => b.score - a.score)
            .slice(0, this.maxPassages);

        if (!passages.length) {
            return this.unknownAnswer();
        }

        const seen = new Set();

        const unique = passages.filter(item => {
            const key = item.text.toLowerCase().trim();

            if (seen.has(key)) return false;

            seen.add(key);
            return true;
        });

        const averageScore =
            unique.reduce((sum, item) => sum + item.score, 0) /
            unique.length;

        const confidence =
            averageScore >= 0.45 ? "high" :
            averageScore >= 0.20 ? "medium" :
            "low";

        const sources = [
            ...new Map(
                unique.map(item => [
                    item.id,
                    {
                        id: item.id,
                        title: item.title
                    }
                ])
            ).values()
        ];

        return {
            answer: unique.map(item => item.text.trim()).join("\n\n"),
            sources,
            grounded: true,
            confidence,
            confidenceScore: Number(averageScore.toFixed(4)),
            passageCount: unique.length
        };
    }

    unknownAnswer() {
        return {
            answer:
                "I couldn't find sufficiently relevant evidence " +
                "in my knowledge base to answer that reliably.",
            sources: [],
            grounded: false,
            confidence: "none",
            confidenceScore: 0,
            passageCount: 0
        };
    }
}
