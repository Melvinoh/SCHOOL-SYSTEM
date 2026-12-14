import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { GraphEnabledAssistant } from "../src/graph-enabled-assistant.js";
import { ScratchAgent } from "../src/agent.js";

console.log("SCRATCH-AI GRAPH-ENABLED ASSISTANT TEST\n");

const directory = await fs.mkdtemp(
    path.join(os.tmpdir(), "scratch-ai-integrated-")
);

try {
    const agent = new ScratchAgent(null, {
        knowledgeGraphPath: path.join(directory, "graph.json")
    });
    const assistant = new GraphEnabledAssistant(agent);

    await assistant.knowledgeGraph.ready;

    const learned = await assistant.learnGraph(`
        JavaScript is a programming language.
        JavaScript has functions.
        Functions contain reusable code.
        JavaScript uses variables.
    `);

    assert.equal(learned.addedEntities, 5);
    console.log("Assistant graph learning: PASS");

    assert.equal(learned.addedRelations, 4);
    console.log("Relationship integration: PASS");

    const response = await assistant.process(
        "What do we know about JavaScript?"
    );

    assert.equal(response.success, true);
    assert.equal(response.source, "knowledge_graph");

    console.log("Graph-based question answering: PASS");

    assert.ok(response.answer.includes("JavaScript has functions."));

    console.log("Readable graph answers: PASS");

    const secondAgent = new ScratchAgent(null, {
        knowledgeGraphPath: path.join(directory, "graph.json")
    });
    const second = new GraphEnabledAssistant(secondAgent);

    await second.knowledgeGraph.ready;

    const restored = await second.process(
        "Explain JavaScript"
    );

    assert.equal(restored.source, "knowledge_graph");

    console.log("Persistent assistant knowledge: PASS");

    console.log("\nGRAPH-ENABLED ASSISTANT TEST: PASS");

} finally {
    await fs.rm(directory, {
        recursive: true,
        force: true
    });
}
