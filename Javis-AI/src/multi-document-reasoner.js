import { ContradictionDetector } from "./contradiction-detector.js";
import { AnswerBuilder } from "./answer-builder.js";

export class MultiDocumentReasoner {
    constructor(options = {}) {
        this.maxDocuments = options.maxDocuments ?? 5;
        this.maxPassagesPerDocument =
            options.maxPassagesPerDocument ?? 2;

        this.answerBuilder = new AnswerBuilder(options);
        this.contradictionDetector = new ContradictionDetector();
    }

    build(retrieval) {
        if (!retrieval || !Array.isArray(retrieval.passages)) {
            return this.answerBuilder.build(retrieval);
        }

        const groups = new Map();

        for (const passage of retrieval.passages) {
            if (
                typeof passage.text !== "string" ||
                !passage.text.trim()
            ) {
                continue;
            }

            const id = passage.id ?? passage.title ?? "unknown";

            if (!groups.has(id)) {
                groups.set(id, {
                    id,
                    title: passage.title ?? "Untitled document",
                    passages: []
                });
            }

            groups.get(id).passages.push(passage);
        }

        const rankedGroups = [...groups.values()]
            .map(group => {
                const unique = [
                    ...new Map(
                        group.passages.map(item => [
                            item.text.toLowerCase().trim(),
                            item
                        ])
                    ).values()
                ];

                unique.sort((a, b) => b.score - a.score);

                const selected = unique.slice(
                    0,
                    this.maxPassagesPerDocument
                );

                return {
                    ...group,
                    passages: selected,
                    bestScore: selected[0]?.score ?? 0
                };
            })
            .sort((a, b) => b.bestScore - a.bestScore)
            .slice(0, this.maxDocuments);

        const selectedPassages = rankedGroups.flatMap(
            group => group.passages
        );

        const contradictions = this.contradictionDetector.detect(selectedPassages);

        const result = this.answerBuilder.build({
            passages: selectedPassages
        });

        if (!result.grounded) {
            return {
                ...result,
                documentGroups: [],
                sourceCount: 0,
                multiDocument: false
            };
        }

        const evidenceGroups = rankedGroups
            .filter(group =>
                result.sources.some(source => source.id === group.id)
            )
            .map(group => ({
                id: group.id,
                title: group.title,
                passages: group.passages.map(item => item.text)
            }));

        return {
            ...result,
            documentGroups: evidenceGroups,
            sourceCount: result.sources.length,
            multiDocument: result.sources.length > 1,
            contradictions,
            hasContradictions: contradictions.length > 0
        };
    }
}
