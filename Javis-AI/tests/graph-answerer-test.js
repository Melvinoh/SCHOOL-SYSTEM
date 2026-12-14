import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { KnowledgeGraph } from "../src/knowledge-graph.js";
import { GraphAnswerer } from "../src/graph-answerer.js";

console.log("SCRATCH-AI GRAPH ANSWERER TEST\n");

const directory = await fs.mkdtemp(
    path.join(os.tmpdir(), "scratch-ai-answerer-")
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
        "Productivity"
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

    const answerer = new GraphAnswerer(graph);

    const result = await answerer.answer("JavaScript", 2);

    assert.equal(result.found, true);
    console.log("Knowledge lookup: PASS");

    assert.ok(result.facts.length >= 2);
    console.log("Connected fact generation: PASS");

    assert.ok(result.answer.includes("JavaScript has Functions."));
    console.log("Readable answer generation: PASS");

    assert.ok(result.facts.some(
        fact => fact.entity === "Reusable code"
    ));

    console.log("Multi-step knowledge answering: PASS");

    const unknown = await answerer.answer("Unknown");

    assert.equal(unknown.found, false);
    assert.equal(unknown.facts.length, 0);

    console.log("Unknown knowledge protection: PASS");

    const isolatedGraph = new KnowledgeGraph({
        filePath: path.join(directory, "isolated.json")
    });

    await isolatedGraph.ready;
    await isolatedGraph.addEntity("Python");

    const isolatedAnswerer = new GraphAnswerer(isolatedGraph);
    const isolated = await isolatedAnswerer.answer("Python");

    assert.equal(isolated.found, true);
    assert.equal(isolated.facts.length, 0);

    console.log("Disconnected entity handling: PASS");

    console.log("\nGRAPH ANSWERER TEST: PASS");

} finally {
    await fs.rm(directory, {
        recursive: true,
        force: true
    });
}
