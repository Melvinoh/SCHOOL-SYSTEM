import { SemanticSearch } from "./semantic-search.js";

export class KnowledgeRetriever {
    constructor(knowledgeBase) {
        if (!knowledgeBase) {
            throw new Error("KnowledgeBase is required.");
        }

        this.knowledgeBase = knowledgeBase;
        this.semanticSearch = new SemanticSearch();
    }

    getKeywords(text) {
        const stopWords = new Set([
            "the", "is", "are", "was", "were", "a", "an",
            "and", "or", "to", "of", "in", "on", "for",
            "with", "what", "how", "why", "when", "where",
            "does", "do", "it", "this", "that", "me", "my"
        ]);

        return String(text)
            .toLowerCase()
            .match(/[a-z0-9]+/g)
            ?.filter(word => !stopWords.has(word)) ?? [];
    }

    splitSentences(content) {
        return String(content)
            .replace(/^#+\s*/gm, "")
            .split(/(?<=[.!?])\s+|\n+/)
            .map(sentence => sentence.trim())
            .filter(Boolean);
    }

    async retrieve(query, limit = 5) {
        const documents = await this.knowledgeBase.list();

        if (!documents.length) {
            return {
                answer: "",
                sources: [],
                passages: []
            };
        }

        // Refresh embeddings to include newly added documents.
        this.semanticSearch.train(documents);

        const keywords = this.getKeywords(query);

        const semanticResults = this.semanticSearch.search(
            query,
            documents,
            documents.length
        );

        const semanticScores = new Map(
            semanticResults.map(document => [
                document.id,
                document.semanticScore
            ])
        );

        const scoredPassages = [];

        for (const document of documents) {
            const sentences = this.splitSentences(document.content);

            const semanticScore =
                semanticScores.get(document.id) ?? 0;

            for (const sentence of sentences) {
                const sentenceWords = this.getKeywords(sentence);

                const matches = keywords.filter(keyword =>
                    sentenceWords.includes(keyword)
                );

                const keywordScore = keywords.length
                    ? matches.length / keywords.length
                    : 0;

                // Combine exact keyword overlap and semantic similarity.
                const score =
                    keywordScore * 0.6 +
                    semanticScore * 0.4;

                if (score > 0) {
                    scoredPassages.push({
                        text: sentence,
                        title: document.title,
                        id: document.id,
                        score,
                        keywordScore,
                        semanticScore
                    });
                }
            }
        }

        scoredPassages.sort((a, b) => b.score - a.score);

        const passages = [];
        const seen = new Set();

        for (const passage of scoredPassages) {
            const key = passage.text.toLowerCase();

            if (seen.has(key)) continue;

            seen.add(key);
            passages.push(passage);

            if (passages.length >= limit) break;
        }

        const sources = [
            ...new Map(
                passages.map(passage => [
                    passage.id,
                    {
                        id: passage.id,
                        title: passage.title
                    }
                ])
            ).values()
        ];

        return {
            answer: passages.map(item => item.text).join("\n"),
            sources,
            passages
        };
    }
}
