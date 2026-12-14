import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { GraphEnabledAssistant } from
    "../src/graph-enabled-assistant.js";

console.log("SCRATCH-AI GRAPH CONTEXT TEST\n");

const directory = await fs.mkdtemp(
    path.join(os.tmpdir(), "scratch-context-")
);

try {
    const assistant = new GraphEnabledAssistant({}, {
        graphOptions: {
            filePath: path.join(directory, "graph.json")
        }
    });

    await assistant.knowledgeGraph.ready;

    await assistant.learnGraph(`
        JavaScript is a programming language.
        JavaScript has functions.
        Functions contain reusable code.
        JavaScript uses variables.
    `);

    const first = await assistant.process(
        "What do we know about JavaScript?"
    );

    assert.equal(first.source, "knowledge_graph");
    assert.equal(first.entity, "JavaScript");

    console.log("Initial graph question: PASS");

    const context = assistant.context.getContext();

    assert.equal(context.lastTopic, "JavaScript");

    console.log("Graph topic memory: PASS");

    const second = await assistant.process(
        "What does it do?"
    );

    assert.equal(second.source, "knowledge_graph");
    assert.equal(second.entity, "JavaScript");

    console.log("Pronoun-based follow-up: PASS");

    assert.ok(
        second.answer.includes("JavaScript has functions.")
    );

    console.log("Contextual graph reasoning: PASS");

    console.log("\nGRAPH CONTEXT TEST: PASS");

} finally {
    await fs.rm(directory, {
        recursive: true,
        force: true
    });
}
