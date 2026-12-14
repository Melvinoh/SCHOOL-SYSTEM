import { EvidenceFormatter } from "./evidence-formatter.js";
import { MultiDocumentReasoner } from "./multi-document-reasoner.js";
import { AnswerBuilder } from "./answer-builder.js";
import { ConversationContext } from "./conversation-context.js";
import { ProgrammingResponder } from "./programming-responder.js";
export class ScratchAssistant {
    constructor(agent) {
        if (!agent) {
            throw new Error("A ScratchAgent instance is required.");
        }

        this.agent = agent;
        this.context = new ConversationContext();
        this.answerBuilder = new AnswerBuilder();
        this.multiDocumentReasoner = new MultiDocumentReasoner();
        this.evidenceFormatter = new EvidenceFormatter();
        this.programmingResponder = new ProgrammingResponder();
    }

    async process(message, options = {}) {
        const input = String(message).trim();

        if (!input) {
            return {
                success: false,
                source: "validation",
                answer: "Please enter a message."
            };
        }

        await this.agent.ensureBuiltInKnowledge();

        const learned = await this.agent.learnFromMessage(input);

        const selected = this.agent.toolSelector.select(input);

        if (selected) {
            const result = await this.agent.processToolRequest(
                input,
                options
            );

            if (result.requiresApproval) {
                return {
                    success: false,
                    source: "tool",
                    requiresApproval: true,
                    tool: result.tool,
                    answer: result.message
                };
            }

            if (result.success) {
                const actualResult =
                    result.result?.result ?? result.result;

                const answer = `Tool: ${result.tool}\nResult: ${
                    typeof actualResult === "object"
                        ? JSON.stringify(actualResult)
                        : String(actualResult)
                }`;

                await this.saveConversation(input, answer);

                return {
                    success: true,
                    source: "tool",
                    answer,
                    result: actualResult,
                    learned
                };
            }

            return {
                success: false,
                source: "tool",
                answer: result.message
            };
        }

        const contextualQuery = this.context.resolve(input);

        const knowledge = await this.agent.retrieveKnowledge(
            contextualQuery
        );

        const builtAnswer = this.multiDocumentReasoner.build(knowledge);

        // Retrieve additional evidence from specialized assistants.
        const graphEvidence =
            typeof this.getAdditionalEvidence === "function"
                ? await this.getAdditionalEvidence(contextualQuery)
                : null;

        const hasDocuments = builtAnswer.grounded;
        const hasGraph = graphEvidence?.found === true;

        if (hasDocuments || hasGraph) {
            const sections = [];

            if (hasDocuments) {
                const documentAnswer = this.evidenceFormatter.format(
                    builtAnswer.answer,
                    builtAnswer.contradictions ?? []
                );

                sections.push(
                    "DOCUMENT EVIDENCE:\n" + documentAnswer
                );
            }

            if (hasGraph) {
                sections.push(
                    "KNOWLEDGE GRAPH EVIDENCE (relationships are not automatically verified):\n" +
                    graphEvidence.answer
                );
            }

            const answer = sections.join("\n\n");

            const contextSources = [
                ...(hasDocuments ? (knowledge.sources ?? []) : []),
                ...(hasGraph && graphEvidence.entity
                    ? [{ title: graphEvidence.entity }]
                    : [])
            ];

            this.context.update(input, {
                answer,
                sources: contextSources
            });

            await this.saveConversation(input, answer);

            return {
                success: true,
                source: hasDocuments && hasGraph
                    ? "combined-knowledge"
                    : hasDocuments
                        ? "knowledge"
                        : graphEvidence.source,
                answer,
                sources: builtAnswer.sources ?? [],
                grounded: hasDocuments,
                graphDerived: hasGraph,
                entity: hasGraph ? graphEvidence.entity : null,
                inferences: graphEvidence?.inferences ?? [],
                verification: graphEvidence?.verification ?? null,
                graphEvidence: graphEvidence ?? null,
                confidence: builtAnswer.confidence ?? null,
                confidenceScore: builtAnswer.confidenceScore ?? null,
                contradictions: builtAnswer.contradictions ?? [],
                hasContradictions:
                    builtAnswer.hasContradictions ?? false,
                learned
            };
        }

        const conversationalReply = this.getConversationalReply(input);

        if (conversationalReply) {
            await this.saveConversation(input, conversationalReply);

            return {
                success: true,
                source: "conversation",
                answer: conversationalReply,
                learned
            };
        }

        const memories = await this.agent.recallMemories(input);

        if (memories.length > 0) {
            const answer = memories
                .map(item => item.content)
                .join("\n");

            this.context.update(input, {
                answer,
                sources: []
            });

            await this.saveConversation(input, answer);

            return {
                success: true,
                source: "memory",
                answer,
                memories,
                learned
            };
        }

        const programmingAnswer =
            this.programmingResponder.respond(input);

        if (programmingAnswer) {
            this.context.update(input, {
                answer: programmingAnswer,
                sources: []
            });

            await this.saveConversation(input, programmingAnswer);

            return {
                success: true,
                source: "programming-guide",
                answer: programmingAnswer,
                grounded: true,
                learned
            };
        }

        if (this.programmingResponder.isProgrammingQuestion(input)) {
            const answer =
                "I recognize this as a programming question, but I don't " +
                "have reliable information about that topic yet. " +
                "I won't guess or generate unverified code. " +
                "You can teach me about it through the knowledge base.";

            await this.saveConversation(input, answer);

            return {
                success: true,
                source: "programming-fallback",
                answer,
                grounded: false,
                learned
            };
        }

        if (this.agent.generator) {
            const answer = await this.agent.chat(input, options);

            this.context.update(input, {
                answer,
                sources: []
            });

            await this.saveConversation(input, answer);

            return {
                success: true,
                source: "language-model",
                answer,
                learned
            };
        }

        const answer =
            "I don't know the answer yet. You can teach me a fact, " +
            "ask me to calculate something, or connect a trained model.";

        await this.saveConversation(input, answer);

        return {
            success: true,
            source: "fallback",
            answer,
            learned
        };
    }

    getConversationalReply(message) {
        const text = message.trim().toLowerCase();

        if (/^(hi|hello|hey|hiya|howdy)[!.?]*$/.test(text)) {
            return "Hello! I'm SCRATCH-AI. How can I help you today?";
        }

        if (/^(good morning|good afternoon|good evening)[!.?]*$/.test(text)) {
            return "Hello! I hope you're having a great day. What would you like to explore?";
        }

        if (/^(how are you|how are you doing)[?!.]*$/.test(text)) {
            return "I'm doing well and ready to help! What would you like to talk about?";
        }

        if (/^(who are you|what are you)[?!.]*$/.test(text)) {
            return "I'm SCRATCH-AI, an experimental AI system built from scratch using JavaScript. I can work with knowledge, memory, and reasoning.";
        }

        if (/^(thanks|thank you|thank you so much)[!.]*$/.test(text)) {
            return "You're welcome! I'm happy to help.";
        }

        if (/^(bye|goodbye|see you)[!.]*$/.test(text)) {
            return "Goodbye! I'll be here when you need me.";
        }

        return null;
    }

    async saveConversation(userMessage, assistantMessage) {
        await this.agent.rememberLongTerm("user", userMessage);
        await this.agent.rememberLongTerm(
            "assistant",
            assistantMessage
        );
    }
}
