import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { KnowledgeGraph } from "../src/knowledge-graph.js";
import { GraphExplorer } from "../src/graph-explorer.js";

console.log("SCRATCH-AI GRAPH EXPLORER TEST\n");

const directory = await fs.mkdtemp(
    path.join(os.tmpdir(), "scratch-ai-explorer-")
);

try {
    const graph = new KnowledgeGraph({
        filePath: path.join(directory, "graph.json")
    });

    await graph.ready;

    for (const name of [
        "JavaScript",
        "Functions",
        "Reusable code",
        "Productivity",
        "Variables"
    ]) {
        await graph.addEntity(name);
    }

    await graph.addRelation(
        "JavaScript", "has", "Functions"
    );

    await graph.addRelation(
        "Functions", "contain", "Reusable code"
    );

    await graph.addRelation(
        "Reusable code", "improves", "Productivity"
    );

    await graph.addRelation(
        "JavaScript", "has", "Variables"
    );

    const explorer = new GraphExplorer(graph);

    const result = await explorer.traverse("JavaScript", 2);

    assert.equal(result.found, true);
    console.log("Starting entity detection: PASS");

    assert.ok(result.results.some(
        item => item.entity === "Reusable code"
    ));

    console.log("Multi-step traversal: PASS");

    assert.ok(result.results.some(
        item => item.entity === "Variables" &&
                item.depth === 1
    ));

    console.log("Direct relationship traversal: PASS");

    const reusable = result.results.find(
        item => item.entity === "Reusable code"
    );

    assert.equal(reusable.path.length, 2);

    console.log("Relationship path tracking: PASS");

    const shallow = await explorer.traverse("JavaScript", 1);

    assert.ok(!shallow.results.some(
        item => item.entity === "Reusable code"
    ));

    console.log("Traversal depth control: PASS");

    const unknown = await explorer.traverse("Unknown");

    assert.equal(unknown.found, false);

    console.log("Unknown entity protection: PASS");

    await assert.rejects(
        () => explorer.traverse("JavaScript", 0)
    );

    console.log("Invalid depth protection: PASS");

    console.log("\nGRAPH EXPLORER TEST: PASS");

} finally {
    await fs.rm(directory, {
        recursive: true,
        force: true
    });
}
