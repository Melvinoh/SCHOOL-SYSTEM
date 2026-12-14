export class GraphExplorer {
    constructor(knowledgeGraph) {
        if (!knowledgeGraph) {
            throw new Error("KnowledgeGraph is required");
        }

        this.graph = knowledgeGraph;
    }

    async traverse(entityName, maxDepth = 2) {
        await this.graph.ready;

        if (!Number.isInteger(maxDepth) || maxDepth < 1 || maxDepth > 10) {
            throw new Error("Depth must be an integer between 1 and 10");
        }

        const start = this.graph.findEntity(entityName);

        if (!start) {
            return {
                found: false,
                start: null,
                results: []
            };
        }

        const graph = await this.graph.getGraph();

        const queue = [{
            id: start.id,
            depth: 0,
            path: []
        }];

        const visited = new Map([[start.id, 0]]);
        const results = [];

        while (queue.length > 0) {
            const current = queue.shift();

            if (current.depth >= maxDepth) {
                continue;
            }

            for (const edge of graph.edges) {
                let nextId;
                let direction;

                if (edge.from === current.id) {
                    nextId = edge.to;
                    direction = "outgoing";
                } else if (edge.to === current.id) {
                    nextId = edge.from;
                    direction = "incoming";
                } else {
                    continue;
                }

                const nextDepth = current.depth + 1;

                if (
                    visited.has(nextId) &&
                    visited.get(nextId) <= nextDepth
                ) {
                    continue;
                }

                const nextNode = graph.nodes.find(
                    node => node.id === nextId
                );

                if (!nextNode) continue;

                visited.set(nextId, nextDepth);

                const step = {
                    from: direction === "outgoing"
                        ? this.graph.nodes.find(n => n.id === current.id)?.name
                        : nextNode.name,

                    relation: edge.relation,

                    to: direction === "outgoing"
                        ? nextNode.name
                        : this.graph.nodes.find(n => n.id === current.id)?.name,

                    direction
                };

                const newPath = [...current.path, step];

                results.push({
                    entity: nextNode.name,
                    depth: nextDepth,
                    path: newPath
                });

                queue.push({
                    id: nextId,
                    depth: nextDepth,
                    path: newPath
                });
            }
        }

        return {
            found: true,
            start: start.name,
            results
        };
    }
}
