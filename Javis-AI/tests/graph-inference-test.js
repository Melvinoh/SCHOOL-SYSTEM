import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { KnowledgeGraph } from
    "../src/knowledge-graph.js";

import { GraphInference } from
    "../src/graph-inference.js";

console.log("SCRATCH-AI GRAPH INFERENCE TEST\n");

const directory = await fs.mkdtemp(
    path.join(os.tmpdir(), "scratch-inference-")
);

try {
    const graph = new KnowledgeGraph({
        filePath: path.join(directory, "graph.json")
    });

    await graph.ready;

    const entities = [
        "JavaScript",
        "Functions",
        "Reusable Code",
        "Developers"
    ];

    for (const entity of entities) {
        await graph.addEntity(entity);
    }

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

    console.log("Knowledge preparation: PASS");

    const inference = new GraphInference(graph);

    const result = await inference.inferForEntity(
        "JavaScript",
        5
    );

    assert.equal(result.found, true);

    console.log("Entity inference: PASS");

    const developers = result.inferences.find(
        item => item.target === "Developers"
    );

    assert.ok(developers);

    assert.equal(developers.status, "inferred");
    assert.equal(developers.depth, 3);

    console.log("Indirect relationship discovery: PASS");

    assert.equal(developers.evidence.length, 3);

    console.log("Evidence path preservation: PASS");

    const direct = result.inferences.find(
        item => item.target === "Functions"
    );

    assert.equal(direct, undefined);

    console.log("Direct fact exclusion: PASS");

    const explanation = await inference.explainInference(
        "JavaScript",
        "Developers"
    );

    assert.equal(explanation.found, true);
    assert.equal(explanation.status, "inferred");

    console.log("Inference explanation: PASS");

    console.log("\nGRAPH INFERENCE TEST: PASS");

} finally {
    await fs.rm(directory, {
        recursive: true,
        force: true
    });
}
