import { ContradictionDetector } from "./contradiction-detector.js";

export class KnowledgeVerifier {
    constructor(knowledgeGraph, options = {}) {
        if (!knowledgeGraph) {
            throw new Error("KnowledgeGraph is required");
        }

        this.graph = knowledgeGraph;
        this.detector = new ContradictionDetector(options);
    }

    async verifyEntity(entityName) {
        await this.graph.ready;

        const graph = await this.graph.getGraph();

        const entity = graph.nodes.find(
            node => node.name.toLowerCase() ===
                String(entityName).trim().toLowerCase()
        );

        if (!entity) {
            return {
                found: false,
                entity: entityName,
                status: "not_found",
                facts: [],
                conflicts: []
            };
        }

        // Collect direct outgoing relationships.
        const facts = graph.edges
            .filter(edge => edge.from === entity.id)
            .map(edge => {
                const target = graph.nodes.find(
                    node => node.id === edge.to
                );

                if (!target) return null;

                return {
                    id: edge.id,
                    title: "Knowledge graph",
                    type: "direct",
                    text: `${entity.name} ${edge.relation} ${target.name}`
                };
            })
            .filter(Boolean);

        const conflicts = this.detector.detect(facts);

        return {
            found: true,
            entity: entity.name,
            status: conflicts.length > 0
                ? "conflicting"
                : facts.length > 0
                    ? "unverified"
                    : "no_evidence",
            verified: false,
            totalFacts: facts.length,
            facts,
            conflicts,
            message: conflicts.length > 0
                ? "Possible contradictions were detected. Review the conflicting statements."
                : facts.length > 0
                    ? "Direct facts were found, but they have not been independently verified."
                    : "No direct outgoing facts were found for this entity."
        };
    }

    verifyStatements(passages) {
        const conflicts = this.detector.detect(passages);

        return {
            status: conflicts.length > 0
                ? "conflicting"
                : passages.length > 0
                    ? "unverified"
                    : "no_evidence",
            verified: false,
            totalStatements: passages.length,
            conflicts
        };
    }

    classifyEvidence(evidence) {
        if (evidence?.status === "inferred" ||
            evidence?.type === "indirect_connection") {
            return {
                type: "inferred",
                status: "inferred",
                verified: false,
                message: "This is an indirect connection supported by a reasoning path, not a directly stored fact."
            };
        }

        return {
            type: "direct",
            status: "unverified",
            verified: false,
            message: "This is direct stored information, but it has not been independently verified."
        };
    }
}
