export class SemanticSearch {
    constructor(options = {}) {
        this.windowSize = options.windowSize ?? 3;
        this.vocabulary = new Map();
        this.wordVectors = new Map();
    }

    tokenize(text) {
        return String(text)
            .toLowerCase()
            .match(/[a-z0-9]+/g) ?? [];
    }

    train(documents) {
        this.vocabulary.clear();
        this.wordVectors.clear();

        const tokenizedDocuments = documents.map(document =>
            this.tokenize(
                `${document.title ?? ""} ${document.content ?? ""}`
            )
        );

        const words = new Set(tokenizedDocuments.flat());

        for (const word of words) {
            this.vocabulary.set(word, this.vocabulary.size);
        }

        const size = this.vocabulary.size;

        for (const word of words) {
            const vector = new Array(size).fill(0);
            vector[this.vocabulary.get(word)] = 1;
            this.wordVectors.set(word, vector);
        }

        for (const tokens of tokenizedDocuments) {
            for (let i = 0; i < tokens.length; i++) {
                const word = tokens[i];
                const vector = this.wordVectors.get(word);

                const start = Math.max(0, i - this.windowSize);
                const end = Math.min(
                    tokens.length - 1,
                    i + this.windowSize
                );

                for (let j = start; j <= end; j++) {
                    if (i === j) continue;

                    const contextWord = tokens[j];
                    const contextIndex =
                        this.vocabulary.get(contextWord);

                    const distance = Math.abs(i - j);

                    vector[contextIndex] += 1 / distance;
                }
            }
        }

        return {
            vocabularySize: size,
            documentsTrained: documents.length
        };
    }

    embed(text) {
        const tokens = this.tokenize(text);
        const size = this.vocabulary.size;
        const result = new Array(size).fill(0);
        let found = 0;

        for (const token of tokens) {
            const vector = this.wordVectors.get(token);

            if (!vector) continue;

            found++;

            for (let i = 0; i < size; i++) {
                result[i] += vector[i];
            }
        }

        return {
            vector: result,
            found
        };
    }

    cosineSimilarity(a, b) {
        if (!a.length || a.length !== b.length) return 0;

        let dot = 0;
        let normA = 0;
        let normB = 0;

        for (let i = 0; i < a.length; i++) {
            dot += a[i] * b[i];
            normA += a[i] * a[i];
            normB += b[i] * b[i];
        }

        if (normA === 0 || normB === 0) return 0;

        return dot / (Math.sqrt(normA) * Math.sqrt(normB));
    }

    search(query, documents, limit = 5) {
        if (!this.vocabulary.size) {
            this.train(documents);
        }

        const queryEmbedding = this.embed(query);

        if (queryEmbedding.found === 0) return [];

        return documents
            .map(document => {
                const documentEmbedding = this.embed(
                    `${document.title ?? ""} ${document.content ?? ""}`
                );

                const score = this.cosineSimilarity(
                    queryEmbedding.vector,
                    documentEmbedding.vector
                );

                return {
                    ...document,
                    semanticScore: score
                };
            })
            .filter(document => document.semanticScore > 0)
            .sort((a, b) =>
                b.semanticScore - a.semanticScore
            )
            .slice(0, limit);
    }
}
