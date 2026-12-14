export class ContradictionDetector {
    constructor(options = {}) {
        this.minimumOverlap = options.minimumOverlap ?? 0.5;

        this.negations = new Set([
            "not", "no", "never", "neither", "cannot",
            "can't", "isn't", "aren't", "wasn't",
            "weren't", "doesn't", "don't", "won't"
        ]);
    }

    tokenize(text) {
        return String(text)
            .toLowerCase()
            .match(/[a-z0-9']+/g) ?? [];
    }

    analyze(sentence) {
        const words = this.tokenize(sentence);
        const negated = words.some(word =>
            this.negations.has(word)
        );

        const normalized = words
            .filter(word => !this.negations.has(word));

        return {
            original: sentence,
            negated,
            words: new Set(normalized)
        };
    }

    compare(first, second) {
        const a = this.analyze(first);
        const b = this.analyze(second);

        if (a.negated === b.negated) {
            return {
                contradiction: false,
                overlap: 0
            };
        }

        const common = [...a.words].filter(word =>
            b.words.has(word)
        );

        const union = new Set([...a.words, ...b.words]);

        const overlap = union.size
            ? common.length / union.size
            : 0;

        return {
            contradiction: overlap >= this.minimumOverlap,
            overlap: Number(overlap.toFixed(4)),
            statements: [first, second]
        };
    }

    detect(passages) {
        const conflicts = [];

        for (let i = 0; i < passages.length; i++) {
            for (let j = i + 1; j < passages.length; j++) {
                const result = this.compare(
                    passages[i].text,
                    passages[j].text
                );

                if (result.contradiction) {
                    conflicts.push({
                        ...result,
                        sources: [
                            {
                                id: passages[i].id,
                                title: passages[i].title
                            },
                            {
                                id: passages[j].id,
                                title: passages[j].title
                            }
                        ]
                    });
                }
            }
        }

        return conflicts;
    }
}
