import { ScratchAssistant } from "./assistant.js";
import { ScratchAgent } from "./agent.js";
import { KnowledgeGraph } from "./knowledge-graph.js";
import { KnowledgeGraphLearner } from "./knowledge-graph-learner.js";
import { GraphAnswerer } from "./graph-answerer.js";
import { GraphReasoner } from "./graph-reasoner.js";
import { GraphInference } from "./graph-inference.js";
import { KnowledgeVerifier } from "./knowledge-verifier.js";

export class GraphEnabledAssistant extends ScratchAssistant {
    constructor(agent = null, options = {}) {
        const resolvedAgent =
            agent && typeof agent.learnFromMessage === "function"
                ? agent
                : new ScratchAgent(null, {
                    ...(options.agentOptions ?? {}),
                    knowledgeGraphPath:
                        options.graphOptions?.filePath ??
                        options.agentOptions?.knowledgeGraphPath
                });

        super(resolvedAgent);

        // Reuse the graph owned by ScratchAgent.
        this.knowledgeGraph =
            options.knowledgeGraph ??
            resolvedAgent.knowledgeGraph ??
            new KnowledgeGraph(options.graphOptions);

        const sharedAgentGraph =
            resolvedAgent.knowledgeGraph === this.knowledgeGraph;

        this.graphLearner =
            sharedAgentGraph && resolvedAgent.graphLearner
                ? resolvedAgent.graphLearner
                : new KnowledgeGraphLearner(this.knowledgeGraph);

        this.graphAnswerer =
            sharedAgentGraph && resolvedAgent.graphAnswerer
                ? resolvedAgent.graphAnswerer
                : new GraphAnswerer(this.knowledgeGraph);

        this.graphReasoner = new GraphReasoner(
            this.knowledgeGraph
        );

        this.graphInference = new GraphInference(
            this.knowledgeGraph
        );

        this.knowledgeVerifier =
            sharedAgentGraph && resolvedAgent.knowledgeVerifier
                ? resolvedAgent.knowledgeVerifier
                : new KnowledgeVerifier(
                    this.knowledgeGraph,
                    options.verifierOptions
                );
    }

    async learnGraph(text) {
        return await this.graphLearner.learn(text);
    }

    async findGraphEntity(question) {
        await this.knowledgeGraph.ready;

        const graph = await this.knowledgeGraph.getGraph();
        const normalized = String(question).toLowerCase();

        return graph.nodes
            .filter(node =>
                normalized.includes(node.name.toLowerCase())
            )
            .sort((a, b) => b.name.length - a.name.length)[0] ?? null;
    }

    async askGraph(question) {
        const entity = await this.findGraphEntity(question);

        if (!entity) {
            return {
                found: false,
                answer: "No matching entity was found."
            };
        }

        return await this.graphAnswerer.answer(
            entity.name,
            3
        );
    }

    async inferGraph(question) {
        const entity = await this.findGraphEntity(question);

        if (!entity) {
            return {
                found: false,
                answer: "No known entity was found for inference."
            };
        }

        return await this.graphInference.inferForEntity(
            entity.name,
            5
        );
    }

    async getVerification(entityName) {
        return await this.knowledgeVerifier.verifyEntity(
            entityName
        );
    }

    formatVerifiedAnswer(answer, verification) {
        return this.evidenceFormatter.format(
            answer,
            verification?.conflicts ?? []
        );
    }

    async getAdditionalEvidence(question) {
        const inferenceQuestion =
            /\b(indirectly|indirect connection|infer|inference|inferable)\b/i
                .test(question);

        if (inferenceQuestion) {
            const result = await this.inferGraph(question);

            if (result.found && result.inferences?.length > 0) {
                const verification = await this.getVerification(
                    result.entity
                );

                return {
                    found: true,
                    source: "knowledge_graph_inference",
                    entity: result.entity,
                    answer: this.formatVerifiedAnswer(
                        result.inferences
                            .map(item => item.explanation)
                            .join("\n"),
                        verification
                    ),
                    inferences: result.inferences,
                    verification
                };
            }
        }

        const connection = await this.graphReasoner.connect(
            question,
            5
        );

        if (connection.found && connection.steps.length > 1) {
            const verification = await this.getVerification(
                connection.start
            );

            return {
                found: true,
                source: "knowledge_graph_reasoning",
                entity: connection.start,
                answer: this.formatVerifiedAnswer(
                    connection.answer,
                    verification
                ),
                connection,
                verification
            };
        }

        const graphQuestion =
            /\b(what|explain|describe|tell me|how|which|who|why)\b/i
                .test(question) ||
            this.context.isFollowUp(question);

        if (graphQuestion) {
            const result = await this.askGraph(question);

            if (result.found && result.facts?.length > 0) {
                const verification = await this.getVerification(
                    result.entity
                );

                return {
                    found: true,
                    source: "knowledge_graph",
                    entity: result.entity,
                    answer: this.formatVerifiedAnswer(
                        result.answer,
                        verification
                    ),
                    facts: result.facts,
                    verification
                };
            }
        }

        return { found: false };
    }

}
