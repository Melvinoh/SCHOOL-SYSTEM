import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { KnowledgeGraph } from "../src/knowledge-graph.js";

console.log("SCRATCH-AI KNOWLEDGE GRAPH TEST\n");

const directory = await fs.mkdtemp(
    path.join(os.tmpdir(), "scratch-ai-graph-")
);

const filePath = path.join(directory, "graph.json");

try {
    const graph = new KnowledgeGraph({ filePath });

    await graph.ready;

    const javascript = await graph.addEntity(
        "JavaScript",
        "programming language",
        "A language used to build applications"
    );

    const functions = await graph.addEntity(
        "Functions",
        "programming concept",
        "Reusable blocks of code"
    );

    const variables = await graph.addEntity(
        "Variables",
        "programming concept",
        "Named storage for values"
    );

    assert.equal(javascript.duplicate, false);
    assert.equal(functions.duplicate, false);
    assert.equal(variables.duplicate, false);

    console.log("Entity creation: PASS");

    const duplicate = await graph.addEntity("JavaScript");

    assert.equal(duplicate.duplicate, true);

    console.log("Duplicate prevention: PASS");

    await graph.addRelation(
        "JavaScript",
        "has concept",
        "Functions"
    );

    await graph.addRelation(
        "JavaScript",
        "has concept",
        "Variables"
    );

    console.log("Relationship creation: PASS");

    const relations = await graph.getRelations("JavaScript");

    assert.equal(relations.length, 2);
    assert.ok(relations.some(item => item.entity === "Functions"));

    console.log("Relationship retrieval: PASS");

    const results = await graph.search("programming language");

    assert.ok(results.some(item => item.name === "JavaScript"));

    console.log("Entity search: PASS");

    const restored = new KnowledgeGraph({ filePath });

    await restored.ready;

    const restoredRelations = await restored.getRelations("JavaScript");

    assert.equal(restoredRelations.length, 2);

    console.log("Persistent graph storage: PASS");

    const data = await restored.getGraph();

    assert.equal(data.nodes.length, 3);
    assert.equal(data.edges.length, 2);

    console.log("Graph structure: PASS");

    console.log("\nKNOWLEDGE GRAPH TEST: PASS");

} finally {
    await fs.rm(directory, {
        recursive: true,
        force: true
    });
}
