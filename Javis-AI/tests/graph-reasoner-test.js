import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { GraphEnabledAssistant } from
    "../src/graph-enabled-assistant.js";

console.log("SCRATCH-AI MULTI-HOP REASONING TEST\n");

const directory = await fs.mkdtemp(
    path.join(os.tmpdir(), "scratch-reasoning-")
);

try {
    const assistant = new GraphEnabledAssistant({}, {
        graphOptions: {
            filePath: path.join(directory, "graph.json")
        }
    });

    const graph = assistant.knowledgeGraph;

    await graph.ready;

    await graph.addEntity("JavaScript");
    await graph.addEntity("Functions");
    await graph.addEntity("Reusable Code");
    await graph.addEntity("Developers");

    await graph.addRelation(
        "JavaScript",
        "has",
        "Functions"
    );

    await graph.addRelation(
        "Functions",
        "contain",
        "Reusable Code"
    );

    await graph.addRelation(
        "Reusable Code",
        "helps",
        "Developers"
    );

    console.log("Knowledge chain creation: PASS");

    const result = await assistant.graphReasoner.connect(
        "How is JavaScript connected to Developers?"
    );

    assert.equal(result.found, true);
    assert.equal(result.depth, 3);

    console.log("Three-step connection discovery: PASS");

    assert.equal(result.steps.length, 3);

    console.log("Relationship path reconstruction: PASS");

    assert.ok(
        result.answer.includes("JavaScript has Functions.")
    );

    assert.ok(
        result.answer.includes("Reusable Code helps Developers.")
    );

    console.log("Multi-hop answer generation: PASS");

    const response = await assistant.process(
        "How is JavaScript connected to Developers?"
    );

    assert.equal(response.success, true);

    assert.equal(
        response.source,
        "knowledge_graph_reasoning"
    );

    console.log("Assistant reasoning integration: PASS");

    console.log("\nMULTI-HOP REASONING TEST: PASS");

} finally {
    await fs.rm(directory, {
        recursive: true,
        force: true
    });
}
