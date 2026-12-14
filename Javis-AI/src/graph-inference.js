import { GraphExplorer } from "./graph-explorer.js";

export class GraphInference {
    constructor(knowledgeGraph) {
        if (!knowledgeGraph) {
            throw new Error("KnowledgeGraph is required");
        }

        this.graph = knowledgeGraph;
        this.explorer = new GraphExplorer(knowledgeGraph);
    }

    async inferForEntity(entityName, maxDepth = 5) {
        await this.graph.ready;

        const traversal = await this.explorer.traverse(
            entityName,
            maxDepth
        );

        if (!traversal.found) {
            return {
                found: false,
                entity: entityName,
                inferences: []
            };
        }

        const inferences = [];
        const seen = new Set();

        for (const result of traversal.results) {
            // Direct relationships are not indirect inferences.
            if (result.depth < 2) {
                continue;
            }

            const key = result.entity.toLowerCase();

            if (seen.has(key)) {
                continue;
            }

            seen.add(key);

            const evidence = result.path.map(step => ({
                from: step.from,
                relation: step.relation,
                to: step.to
            }));

            inferences.push({
                type: "indirect_connection",
                status: "inferred",
                source: traversal.start,
                target: result.entity,
                depth: result.depth,
                evidence,
                explanation:
                    `${traversal.start} is indirectly connected to ` +
                    `${result.entity} through ` +
                    evidence.map(step =>
                        `${step.from} ${step.relation} ${step.to}`
                    ).join("; ")
            });
        }

        return {
            found: true,
            entity: traversal.start,
            totalInferences: inferences.length,
            inferences
        };
    }

    async explainInference(entityName, targetName, maxDepth = 5) {
        const result = await this.inferForEntity(
            entityName,
            maxDepth
        );

        if (!result.found) {
            return {
                found: false,
                answer: `I do not know about ${entityName}.`
            };
        }

        const inference = result.inferences.find(
            item =>
                item.target.toLowerCase() ===
                String(targetName).toLowerCase()
        );

        if (!inference) {
            return {
                found: false,
                answer:
                    `I could not infer an indirect connection between ` +
                    `${entityName} and ${targetName}.`
            };
        }

        return {
            found: true,
            status: "inferred",
            inference,
            answer: inference.explanation
        };
    }
}
