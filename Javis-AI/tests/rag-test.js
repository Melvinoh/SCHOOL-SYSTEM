import { ScratchAgent } from "../src/agent.js";
import { ScratchAssistant } from "../src/assistant.js";

async function runTest() {
    console.log("SCRATCH-AI RAG TEST\n");

    const agent = new ScratchAgent(null);
    const assistant = new ScratchAssistant(agent);

    const title = "JavaScript Closures RAG Test";

    const content =
        "JavaScript closures allow functions to remember variables " +
        "from their outer scope. " +
        "A closure is created when a function is defined inside another " +
        "function and uses variables from the outer function. " +
        "JavaScript arrays store collections of values.";

    const document = await agent.addKnowledge(title, content);

    if (!document) {
        throw new Error("Could not add test document");
    }

    console.log("Knowledge storage: PASS");

    const retrieved = await agent.retrieveKnowledge(
        "Explain JavaScript closures"
    );

    if (!retrieved.answer.includes("outer scope")) {
        throw new Error("Relevant passage was not retrieved");
    }

    console.log("Relevant passage retrieval: PASS");

    if (!retrieved.sources.some(source => source.id === document.id)) {
        throw new Error("Source reference is missing");
    }

    console.log("Source references: PASS");

    const response = await assistant.process(
        "Explain JavaScript closures"
    );

    if (response.source !== "knowledge") {
        throw new Error("Assistant did not use RAG");
    }

    if (!response.answer.includes("outer scope")) {
        throw new Error("Assistant answer did not use retrieved content");
    }

    console.log("Assistant RAG integration: PASS");

    await agent.deleteKnowledge(document.id);

    console.log("Test cleanup: PASS");
    console.log("\nRAG TEST: PASS");
}

runTest().catch(error => {
    console.error("TEST FAILED:", error);
    process.exitCode = 1;
});
