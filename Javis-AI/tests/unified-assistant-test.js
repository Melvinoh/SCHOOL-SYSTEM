import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { ScratchAgent } from "../src/agent.js";
import { GraphEnabledAssistant } from "../src/graph-enabled-assistant.js";

console.log("SCRATCH-AI UNIFIED ASSISTANT TEST\n");

const directory = await fs.mkdtemp(
    path.join(os.tmpdir(), "scratch-unified-")
);

try {
    const agent = new ScratchAgent(null, {
        knowledgeBasePath: path.join(directory, "knowledge.json"),
        knowledgeGraphPath: path.join(directory, "graph.json"),
        memoryPath: path.join(directory, "memory.json")
    });

    const assistant = new GraphEnabledAssistant(agent);

    await Promise.all([
        agent.knowledgeBase.ready,
        agent.knowledgeGraph.ready,
        agent.persistentMemory.ready
    ]);

    // 1. Document-only evidence.
    await agent.knowledgeBase.add(
        "Quartz Harbor",
        "Quartz Harbor is a fictional research station. " +
        "Quartz Harbor studies deep ocean ecosystems."
    );

    const documentResult = await assistant.process(
        "What is Quartz Harbor?"
    );

    assert.equal(documentResult.success, true);
    assert.equal(documentResult.source, "knowledge");
    assert.equal(documentResult.grounded, true);
    console.log("Document-only answering: PASS");

    // 2. Graph-only evidence.
    await assistant.learnGraph(
        "Cedar is a tree. Cedar has needles."
    );

    const graphResult = await assistant.process(
        "What do we know about Cedar?"
    );

    assert.equal(graphResult.success, true);
    assert.equal(graphResult.source, "knowledge_graph");
    assert.equal(graphResult.graphDerived, true);
    assert.ok(graphResult.answer.includes("Cedar"));
    console.log("Graph-only answering: PASS");

    // 3. Combined document and graph evidence.
    await agent.addKnowledge(
        "Lumen Language",
        "Lumen is a programming language. " +
        "Lumen uses modules. Modules organize code."
    );

    const combinedResult = await assistant.process(
        "What do we know about Lumen?"
    );

    assert.equal(combinedResult.success, true);
    assert.equal(combinedResult.source, "combined-knowledge");
    assert.equal(combinedResult.grounded, true);
    assert.equal(combinedResult.graphDerived, true);
    assert.ok(combinedResult.answer.includes("DOCUMENT EVIDENCE:"));
    assert.ok(combinedResult.answer.includes("KNOWLEDGE GRAPH EVIDENCE"));
    console.log("Combined document and graph answering: PASS");

    console.log("\nUNIFIED ASSISTANT TEST: PASS");
} finally {
    await fs.rm(directory, {
        recursive: true,
        force: true
    });
}
