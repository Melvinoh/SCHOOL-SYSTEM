import { TextGenerator } from "./text-generator.js";
import { TaskPlanner } from "./planner.js";
import { ToolRegistry } from "./tools.js";
import { ToolSelector } from "./tool-selector.js";
import { PersistentMemory } from "./persistent-memory.js";
import { MemoryLearner } from "./learning.js";
import { KnowledgeBase } from "./knowledge-base.js";
import { KnowledgeRetriever } from "./knowledge-retriever.js";
import { DocumentIngestion } from "./document-ingestion.js";
import { KnowledgeGraph } from "./knowledge-graph.js";
import { KnowledgeVerifier } from "./knowledge-verifier.js";
import { GraphAnswerer } from "./graph-answerer.js";
import { KnowledgeGraphLearner } from "./knowledge-graph-learner.js";
import { generalKnowledge } from "./general-knowledge.js";

export class ScratchAgent {
    constructor(model = null, options = {}) {
        this.model = model;
        this.generator = model ? new TextGenerator(model) : null;

        this.name = options.name ?? "SCRATCH-AI";
        this.maxMemory = options.maxMemory ?? 20;

        this.memory = [];
        this.tasks = [];

        this.planner = new TaskPlanner();
        this.toolRegistry = new ToolRegistry();
        this.toolSelector = new ToolSelector();

        this.persistentMemory = new PersistentMemory({
            maxMemory: options.maxLongTermMemory ?? 100,
            filePath: options.memoryPath
        });

        this.learning = new MemoryLearner(this);
        this.knowledgeBase = new KnowledgeBase({
            maxDocuments: options.maxDocuments ?? 500,
            filePath: options.knowledgeBasePath
        });
        this.builtInKnowledgePromise = null;
        this.knowledgeRetriever = new KnowledgeRetriever(
            this.knowledgeBase
        );
        this.documentIngestion = new DocumentIngestion(
            this.knowledgeBase
        );

        this.knowledgeGraph = new KnowledgeGraph({
            filePath: options.knowledgeGraphPath
        });

        this.knowledgeVerifier = new KnowledgeVerifier(
            this.knowledgeGraph
        );

        this.graphAnswerer = new GraphAnswerer(
            this.knowledgeGraph
        );

        this.graphLearner = new KnowledgeGraphLearner(
            this.knowledgeGraph
        );

        this.documentIngestion.onIngest = async ({ content }) => {
            return await this.graphLearner.learn(content);
        };
    }

    remember(role, content) {
        this.memory.push({
            role,
            content: String(content),
            timestamp: Date.now()
        });

        if (this.memory.length > this.maxMemory) {
            this.memory.shift();
        }

        return this.getMemory();
    }

    getMemory() {
        return this.memory.map(item => ({ ...item }));
    }

    clearMemory() {
        this.memory = [];
    }

    buildContext(message = "") {
        const history = this.memory
            .map(item => `${item.role}: ${item.content}`)
            .join("\n");

        return message
            ? `${history}\nuser: ${message}`.trim()
            : history;
    }

    async rememberLongTerm(role, content) {
        return await this.persistentMemory.remember(role, content);
    }

    async getLongTermMemory() {
        return await this.persistentMemory.getMemory();
    }

    async clearLongTermMemory() {
        return await this.persistentMemory.clear();
    }

    async buildLongTermContext(message = "") {
        return await this.persistentMemory.buildContext(message);
    }



    async ingestDocument(filePath) {
        return await this.documentIngestion.ingestFile(filePath);
    }

    async ensureBuiltInKnowledge() {
        if (!this.builtInKnowledgePromise) {
            this.builtInKnowledgePromise = (async () => {
                await this.knowledgeBase.ready;

                const existing = await this.knowledgeBase.list();
                const existingTitles = new Set(
                    existing.map(item => item.title.trim().toLowerCase())
                );

                let added = 0;

                for (const item of generalKnowledge) {
                    const title = item.title.trim().toLowerCase();

                    if (existingTitles.has(title)) {
                        continue;
                    }

                    await this.knowledgeBase.add(
                        item.title,
                        item.content
                    );

                    existingTitles.add(title);
                    added++;
                }

                return {
                    success: true,
                    total: generalKnowledge.length,
                    added
                };
            })().catch(error => {
                this.builtInKnowledgePromise = null;
                throw error;
            });
        }

        return await this.builtInKnowledgePromise;
    }

    async retrieveKnowledge(query, limit = 5) {
        return await this.knowledgeRetriever.retrieve(query, limit);
    }

    // Knowledge graph operations

    async addEntity(name, type = "concept", description = "") {
        return await this.knowledgeGraph.addEntity(
            name,
            type,
            description
        );
    }

    async connectEntities(from, relation, to) {
        return await this.knowledgeGraph.addRelation(
            from,
            relation,
            to
        );
    }

    async getEntityRelations(name) {
        return await this.knowledgeGraph.getRelations(name);
    }

    async searchGraph(query) {
        return await this.knowledgeGraph.search(query);
    }

    async verifyEntity(name) {
        return await this.knowledgeVerifier.verifyEntity(name);
    }

    async answerGraph(entityName, maxDepth = 2) {
        return await this.graphAnswerer.answer(
            entityName,
            maxDepth
        );
    }

    async learnGraph(text) {
        return await this.graphLearner.learn(text);
    }

    async addKnowledge(title, content) {
        const result = await this.knowledgeBase.add(title, content);

        await this.graphLearner.learn(content);

        return result;
    }

    async searchKnowledge(query, limit = 3) {
        return await this.knowledgeBase.search(query, limit);
    }

    async getKnowledge() {
        return await this.knowledgeBase.list();
    }

    async deleteKnowledge(id) {
        return await this.knowledgeBase.delete(id);
    }

    async learnFromMessage(message) {
        return await this.learning.learnFromMessage(message);
    }

    async recallMemories(question) {
        return await this.learning.recall(question);
    }


    async answerFromMemory(question) {
        const results = await this.recallMemories(question);

        if (results.length === 0) {
            return "I don't have enough remembered information to answer that yet.";
        }

        return results
            .map(item => item.content)
            .join("\\n");
    }

    limitPromptToTokenBudget(prompt, message, tokenBudget) {
        const tokenizer = this.model?.tokenizer;

        if (
            !tokenizer ||
            typeof tokenizer.encode !== "function" ||
            typeof tokenizer.decode !== "function"
        ) {
            throw new Error("A valid model tokenizer is required");
        }

        if (!Number.isInteger(tokenBudget) || tokenBudget < 1) {
            throw new Error("Token budget must be a positive integer");
        }

        const latestMessage =
            `user: ${String(message ?? "")}\nassistant:`;

        const suffixIds = tokenizer.encode(latestMessage);
        const allIds = tokenizer.encode(String(prompt ?? ""));

        // Preserve the latest message, even when older history is too long.
        if (suffixIds.length >= tokenBudget) {
            return tokenizer.decode(suffixIds.slice(-tokenBudget));
        }

        const historyBudget = tokenBudget - suffixIds.length;
        const historyIds = allIds.slice(
            0,
            Math.max(0, allIds.length - suffixIds.length)
        );

        return tokenizer.decode([
            ...historyIds.slice(-historyBudget),
            ...suffixIds
        ]);
    }

    async chat(message, options = {}) {
        if (!this.generator) {
            throw new Error("A language model is required for chat.");
        }

        const prompt = await this.buildLongTermContext(message);
        const maxLength = this.model.maxLength ?? 128;

        const limitedPrompt = this.limitPromptToTokenBudget(
            prompt,
            message,
            maxLength
        );

        const reply = this.generator.generateContinuation(
            limitedPrompt,
            options.maxTokens ?? 50,
            options
        ).trim();

        await this.rememberLongTerm("user", message);
        await this.rememberLongTerm("assistant", reply);

        this.remember("user", message);
        this.remember("assistant", reply);

        return reply;
    }

    addTask(task) {
        const newTask = {
            id: Date.now() + Math.random(),
            task,
            completed: false
        };

        this.tasks.push(newTask);
        return newTask;
    }

    completeTask(id) {
        const task = this.tasks.find(item => item.id === id);

        if (!task) {
            throw new Error("Task not found");
        }

        task.completed = true;
        return task;
    }

    getTasks() {
        return this.tasks.map(item => ({ ...item }));
    }

    plan(goal, customSteps = null) {
        return this.planner.createPlan(goal, customSteps);
    }

    startNextStep() {
        return this.planner.startNextStep();
    }

    completeStep() {
        return this.planner.completeStep();
    }

    getPlan() {
        return this.planner.getPlan();
    }

    getProgress() {
        return this.planner.getProgress();
    }

    resetPlan() {
        return this.planner.reset();
    }

    useTool(name, args = {}, options = {}) {
        return this.toolRegistry.execute(name, args, options);
    }

    availableTools() {
        return this.toolRegistry.listTools();
    }

    async processToolRequest(message, options = {}) {
        const selected = this.toolSelector.select(message);

        if (!selected) {
            return {
                success: false,
                message: "I could not identify a suitable tool."
            };
        }

        if (
            selected.requiresApproval &&
            options.approved !== true
        ) {
            return {
                success: false,
                requiresApproval: true,
                tool: selected.tool,
                message: `Approval required for ${selected.tool}.`
            };
        }

        try {
            const result = await this.useTool(
                selected.tool,
                selected.args,
                options
            );

            return {
                success: true,
                tool: selected.tool,
                result
            };
        } catch (error) {
            return {
                success: false,
                tool: selected.tool,
                message: error.message
            };
        }
    }
}
