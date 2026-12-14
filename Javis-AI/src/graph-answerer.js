import { GraphExplorer } from "./graph-explorer.js";

export class GraphAnswerer {
    constructor(knowledgeGraph) {
        this.explorer = new GraphExplorer(knowledgeGraph);
    }

    async answer(entityName, maxDepth = 2) {
        const traversal = await this.explorer.traverse(
            entityName,
            maxDepth
        );

        if (!traversal.found) {
            return {
                found: false,
                entity: entityName,
                facts: [],
                answer: "I don't have connected knowledge about " +
                    entityName + "."
            };
        }

        const facts = [];
        const seen = new Set();

        for (const result of traversal.results) {
            const statement = result.path
                .map(step =>
                    `${step.from} ${step.relation} ${step.to}`
                )
                .join(". ") + ".";

            if (!seen.has(statement)) {
                seen.add(statement);
                facts.push({
                    entity: result.entity,
                    depth: result.depth,
                    statement
                });
            }
        }

        const answer = facts.length
            ? facts.map(fact => fact.statement).join("\n")
            : `I know about ${traversal.start}, but have no connected facts yet.`;

        return {
            found: true,
            entity: traversal.start,
            facts,
            answer
        };
    }
}
