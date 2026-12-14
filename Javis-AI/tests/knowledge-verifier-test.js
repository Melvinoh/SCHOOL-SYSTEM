import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { KnowledgeGraph } from "../src/knowledge-graph.js";
import { KnowledgeVerifier } from "../src/knowledge-verifier.js";

async function runTest() {
    const directory = await fs.mkdtemp(
        path.join(os.tmpdir(), "scratch-verifier-")
    );

    try {
        const graph = new KnowledgeGraph({
            filePath: path.join(directory, "graph.json")
        });

        await graph.ready;

        await graph.addEntity("JavaScript");
        await graph.addEntity("Programming Language");

        await graph.addRelation(
            "JavaScript",
            "is a",
            "Programming Language"
        );

        await graph.addRelation(
            "JavaScript",
            "is not a",
            "Programming Language"
        );

        const verifier = new KnowledgeVerifier(graph);

        const result = await verifier.verifyEntity("JavaScript");

        if (!result.found) {
            throw new Error("Entity was not found");
        }

        if (result.totalFacts !== 2) {
            throw new Error("Direct facts were not collected");
        }

        if (result.conflicts.length < 1) {
            throw new Error("Possible contradiction was not detected");
        }

        if (result.status !== "conflicting") {
            throw new Error("Conflict status was not assigned");
        }

        console.log("Direct fact collection: PASS");
        console.log("Contradiction detection: PASS");
        console.log("Conflict status: PASS");

        const inference = verifier.classifyEvidence({
            type: "indirect_connection",
            status: "inferred"
        });

        if (inference.status !== "inferred" ||
            inference.verified !== false) {
            throw new Error("Inference classification failed");
        }

        console.log("Inference classification: PASS");

        const clean = verifier.verifyStatements([
            {
                id: "1",
                title: "Test",
                text: "JavaScript uses functions."
            }
        ]);

        if (clean.status !== "unverified" || clean.verified !== false) {
            throw new Error("Unverified status failed");
        }

        console.log("Unverified information handling: PASS");
        console.log("\nKNOWLEDGE VERIFIER TEST: PASS");
    } finally {
        await fs.rm(directory, {
            recursive: true,
            force: true
        });
    }
}

runTest().catch(error => {
    console.error("TEST FAILED:", error);
    process.exitCode = 1;
});
