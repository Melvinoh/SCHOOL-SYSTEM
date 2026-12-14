import { KnowledgeBase } from "../src/knowledge-base.js";
import { DocumentIngestion } from "../src/document-ingestion.js";
import fs from "node:fs/promises";

async function runTest() {
    console.log("SCRATCH-AI DOCUMENT INGESTION TEST\n");

    const kb = new KnowledgeBase({
        filePath: "./workspace/ingestion-test.json"
    });

    const reader = new DocumentIngestion(kb);

    const document = await reader.ingestFile(
        "documents/javascript-basics.md"
    );

    if (!document) {
        throw new Error("Document ingestion failed");
    }

    console.log("Markdown reading: PASS");

    const results = await kb.search("JavaScript variables");

    if (!results.length) {
        throw new Error("Imported document was not searchable");
    }

    console.log("Knowledge Base storage: PASS");

    let blocked = false;

    try {
        await reader.ingestFile("../../package.json");
    } catch {
        blocked = true;
    }

    if (!blocked) {
        throw new Error("Workspace security test failed");
    }

    console.log("Workspace security: PASS");

    await kb.clear();
    await fs.rm("./workspace/ingestion-test.json", { force: true });

    console.log("\nDOCUMENT INGESTION TEST: PASS");
}

runTest().catch(error => {
    console.error("TEST FAILED:", error);
    process.exitCode = 1;
});
