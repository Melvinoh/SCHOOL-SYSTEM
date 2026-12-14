import { KnowledgeBase } from "../src/knowledge-base.js";
import { DocumentIngestion } from "../src/document-ingestion.js";
import fs from "node:fs/promises";

async function runTest() {
    console.log("SCRATCH-AI FOLDER INGESTION TEST\n");

    const folder = "./workspace/folder-test";
    const database = "./workspace/folder-ingestion-test.json";

    await fs.mkdir(`${folder}/javascript`, { recursive: true });
    await fs.mkdir(`${folder}/python`, { recursive: true });

    await fs.writeFile(
        `${folder}/javascript/variables.md`,
        "# JavaScript Variables\nJavaScript uses let and const to declare variables."
    );

    await fs.writeFile(
        `${folder}/javascript/functions.txt`,
        "JavaScript functions are reusable blocks of code."
    );

    await fs.writeFile(
        `${folder}/python/basics.md`,
        "# Python Basics\nPython uses indentation to organize code."
    );

    await fs.writeFile(
        `${folder}/ignored.json`,
        '{"message":"Ignore this file"}'
    );

    await fs.rm(database, { force: true });

    const kb = new KnowledgeBase({ filePath: database });
    const reader = new DocumentIngestion(kb);

    const report = await reader.ingestFolder("folder-test");

    console.log("Documents found:", report.total);
    console.log("Documents imported:", report.imported);
    console.log("Documents skipped:", report.skipped);

    if (report.total !== 3 || report.imported !== 3) {
        throw new Error("Initial folder import failed");
    }

    console.log("Recursive folder scanning: PASS");

    const results = await kb.search("JavaScript variables");

    if (!results.length) {
        throw new Error("JavaScript retrieval failed");
    }

    console.log("Knowledge retrieval: PASS");

    const pythonResults = await kb.search("Python indentation");

    if (!pythonResults.length) {
        throw new Error("Nested Python retrieval failed");
    }

    console.log("Nested folder ingestion: PASS");

    const repeated = await reader.ingestFolder("folder-test");

    console.log("Repeated import skipped:", repeated.skipped);

    if (repeated.imported !== 0 || repeated.skipped !== 3) {
        throw new Error("Duplicate prevention failed");
    }

    console.log("Duplicate prevention: PASS");

    await kb.clear();
    await fs.rm(database, { force: true });
    await fs.rm(folder, { recursive: true, force: true });

    console.log("\nFOLDER INGESTION TEST: PASS");
}

runTest().catch(error => {
    console.error("TEST FAILED:", error);
    process.exitCode = 1;
});
