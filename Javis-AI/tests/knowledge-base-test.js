import fs from "node:fs/promises";
import { KnowledgeBase } from "../src/knowledge-base.js";

async function runTest() {
    console.log("SCRATCH-AI KNOWLEDGE BASE TEST\n");

    const file = new URL(
        "../workspace/knowledge-test.json",
        import.meta.url
    );

    const knowledge = new KnowledgeBase({
        filePath: file.pathname
    });

    await knowledge.clear();

    const document = await knowledge.add(
        "JavaScript Variables",
        "JavaScript variables store data. Use let for reassigned values and const for values that should not be reassigned."
    );

    if (!document.id) {
        throw new Error("Document was not saved");
    }

    console.log("Document storage: PASS");

    const duplicate = await knowledge.add(
        "JavaScript Variables",
        "JavaScript variables store data. Use let for reassigned values and const for values that should not be reassigned."
    );

    if (!duplicate.duplicate) {
        throw new Error("Duplicate prevention failed");
    }

    console.log("Duplicate prevention: PASS");

    const results = await knowledge.search(
        "Explain JavaScript variables"
    );

    if (results.length === 0 ||
        !results[0].content.includes("let")) {
        throw new Error("Knowledge search failed");
    }

    console.log("Knowledge search: PASS");

    const restored = new KnowledgeBase({
        filePath: file.pathname
    });

    const documents = await restored.list();

    if (documents.length !== 1) {
        throw new Error("Persistent storage failed");
    }

    console.log("Persistent storage: PASS");

    const deleted = await restored.delete(document.id);

    if (!deleted || (await restored.list()).length !== 0) {
        throw new Error("Document deletion failed");
    }

    console.log("Document deletion: PASS");

    await fs.rm(file, { force: true });

    console.log("\nKNOWLEDGE BASE TEST: PASS");
}

runTest().catch(error => {
    console.error("TEST FAILED:", error);
    process.exitCode = 1;
});
