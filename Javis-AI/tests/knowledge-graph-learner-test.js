import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { KnowledgeGraph } from "../src/knowledge-graph.js";
import { KnowledgeGraphLearner } from "../src/knowledge-graph-learner.js";

console.log("SCRATCH-AI KNOWLEDGE GRAPH LEARNER TEST\n");

const directory = await fs.mkdtemp(
    path.join(os.tmpdir(), "scratch-ai-learner-")
);

try {
    const graph = new KnowledgeGraph({
        filePath: path.join(directory, "graph.json")
    });

    await graph.ready;

    const learner = new KnowledgeGraphLearner(graph);

    const result = await learner.learn(`
        JavaScript is a programming language.
        JavaScript has functions.
        Functions contain reusable code.
        JavaScript uses variables.
    `);

    assert.equal(result.addedEntities, 5);
    console.log("Automatic entity storage: PASS");

    assert.equal(result.addedRelations, 4);
    console.log("Automatic relationship storage: PASS");

    const recalled = await learner.recall("JavaScript");

    assert.equal(recalled.found, true);
    assert.equal(recalled.relations.length, 3);

    console.log("Knowledge graph recall: PASS");

    const repeated = await learner.learn(
        "JavaScript has functions."
    );

    assert.equal(repeated.addedEntities, 0);
    assert.equal(repeated.addedRelations, 0);

    console.log("Repeated learning protection: PASS");

    const unknown = await learner.recall("Unknown");

    assert.equal(unknown.found, false);

    console.log("Unknown entity protection: PASS");

    const restored = new KnowledgeGraph({
        filePath: path.join(directory, "graph.json")
    });

    await restored.ready;

    const restoredLearner = new KnowledgeGraphLearner(restored);
    const persistent = await restoredLearner.recall("JavaScript");

    assert.equal(persistent.found, true);
    assert.equal(persistent.relations.length, 3);

    console.log("Persistent learning: PASS");

    console.log("\nKNOWLEDGE GRAPH LEARNER TEST: PASS");

} finally {
    await fs.rm(directory, {
        recursive: true,
        force: true
    });
}
