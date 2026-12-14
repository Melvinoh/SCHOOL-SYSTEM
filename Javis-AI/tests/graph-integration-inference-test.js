import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { GraphEnabledAssistant } from
    "../src/graph-enabled-assistant.js";

console.log("SCRATCH-AI INFERENCE INTEGRATION TEST\n");

const directory = await fs.mkdtemp(
    path.join(os.tmpdir(), "scratch-integration-")
);

try {
    const assistant = new GraphEnabledAssistant({}, {
        graphOptions: {
            filePath: path.join(directory, "graph.json")
        }
    });

    const graph = assistant.knowledgeGraph;

    await graph.ready;

    const entities = [
        "JavaScript",
        "Functions",
        "Reusable Code",
        "Developers",
        "Programming"
    ];

    for (const entity of entities) {
        await graph.addEntity(entity);
    }

    await graph.addRelation(
        "JavaScript", "has", "Functions"
    );

    await graph.addRelation(
        "Functions", "contain", "Reusable Code"
    );

    await graph.addRelation(
        "Reusable Code", "helps", "Developers"
    );

    await graph.addRelation(
        "JavaScript", "is a", "Programming"
    );

    console.log("Knowledge graph preparation: PASS");

    const result = await assistant.inferGraph(
        "What is indirectly connected to JavaScript?"
    );

    assert.equal(result.found, true);

    console.log("Assistant inference access: PASS");

    const developers = result.inferences.find(
        item => item.target === "Developers"
    );

    assert.ok(developers);
    assert.equal(developers.status, "inferred");

    console.log("Indirect knowledge discovery: PASS");

    const response = await assistant.process(
        "What is indirectly connected to JavaScript?"
    );

    assert.equal(response.success, true);

    assert.equal(
        response.source,
        "knowledge_graph_inference"
    );

    console.log("Inference response integration: PASS");

    assert.ok(
        response.answer.includes("Developers")
    );

    console.log("Inference answer generation: PASS");

    assert.ok(
        response.inferences.every(
            item => item.status === "inferred"
        )
    );

    console.log("Inference labels preserved: PASS");

    console.log(
        "\nGRAPH INTEGRATION INFERENCE TEST: PASS"
    );

} finally {
    await fs.rm(directory, {
        recursive: true,
        force: true
    });
}
