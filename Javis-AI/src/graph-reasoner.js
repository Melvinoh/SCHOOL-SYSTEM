import { GraphExplorer } from "./graph-explorer.js";

export class GraphReasoner {
    constructor(knowledgeGraph) {
        if (!knowledgeGraph) {
            throw new Error("KnowledgeGraph is required");
        }

        this.graph = knowledgeGraph;
        this.explorer = new GraphExplorer(knowledgeGraph);
    }

    async connect(question, maxDepth = 5) {
        await this.graph.ready;

        const graph = await this.graph.getGraph();
        const normalized = String(question).toLowerCase();

        // Find entities explicitly mentioned in the question.
        const matches = graph.nodes
            .map(node => ({
                ...node,
                position: normalized.indexOf(
                    node.name.toLowerCase()
                )
            }))
            .filter(node => node.position !== -1)
            .sort((a, b) => a.position - b.position);

        if (matches.length < 2) {
            return {
                found: false,
                answer: "I need two known entities to find a connection."
            };
        }

        const start = matches[0];
        const target = matches[1];

        if (start.id === target.id) {
            return {
                found: false,
                answer: "Please provide two different entities."
            };
        }

        const traversal = await this.explorer.traverse(
            start.name,
            maxDepth
        );

        const connection = traversal.results.find(
            result => result.entity === target.name
        );

        if (!connection) {
            return {
                found: false,
                start: start.name,
                target: target.name,
                answer:
                    `I could not find a connection between ` +
                    `${start.name} and ${target.name}.`
            };
        }

        const steps = connection.path.map(step => ({
            from: step.from,
            relation: step.relation,
            to: step.to,
            statement:
                `${step.from} ${step.relation} ${step.to}`
        }));

        return {
            found: true,
            start: start.name,
            target: target.name,
            depth: connection.depth,
            steps,
            answer: steps
                .map(step => step.statement + ".")
                .join("\n")
        };
    }
}
