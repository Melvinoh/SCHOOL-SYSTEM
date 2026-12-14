import { ScratchAgent } from "../src/agent.js";

async function runTest() {
    console.log("SCRATCH-AI AGENT INGESTION TEST\n");

    const agent = new ScratchAgent(null);

    const document = await agent.ingestDocument(
        "documents/javascript-basics.md"
    );

    if (!document) {
        throw new Error("Agent failed to ingest document");
    }

    console.log("Agent document ingestion: PASS");

    const results = await agent.searchKnowledge(
        "JavaScript variables"
    );

    if (!results.length) {
        throw new Error("Agent cannot retrieve imported document");
    }

    console.log("Agent knowledge retrieval: PASS");

    await agent.deleteKnowledge(document.id);

    console.log("Agent ingestion test cleanup: PASS");
    console.log("\nAGENT INGESTION TEST: PASS");
}

runTest().catch(error => {
    console.error("TEST FAILED:", error);
    process.exitCode = 1;
});
