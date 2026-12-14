import { ScratchAgent } from "../src/agent.js";
import { ScratchAssistant } from "../src/assistant.js";

async function runTest() {
    console.log("SCRATCH-AI CONVERSATION CONTEXT TEST\n");

    const agent = new ScratchAgent(null);
    const assistant = new ScratchAssistant(agent);

    const document = await agent.addKnowledge(
        "JavaScript Closures Context Test",
        "JavaScript closures allow functions to remember variables " +
        "from their outer scope. A closure keeps access to those " +
        "variables even after the outer function has finished."
    );

    const first = await assistant.process(
        "Explain JavaScript closures"
    );

    if (first.source !== "knowledge") {
        throw new Error("Initial knowledge retrieval failed");
    }

    console.log("Initial topic retrieval: PASS");

    const second = await assistant.process(
        "What does it remember?"
    );

    if (second.source !== "knowledge") {
        throw new Error("Follow-up did not retrieve knowledge");
    }

    if (!second.answer.toLowerCase().includes("variables")) {
        throw new Error("Follow-up did not retrieve the relevant answer");
    }

    console.log("Follow-up topic resolution: PASS");
    console.log("Follow-up knowledge retrieval: PASS");

    const context = assistant.context.getContext();

    if (!context.lastTopic.includes("JavaScript Closures")) {
        throw new Error("Conversation topic was not retained");
    }

    console.log("Topic retention: PASS");

    assistant.context.clear();

    if (assistant.context.getContext().lastTopic !== "") {
        throw new Error("Context clearing failed");
    }

    console.log("Context clearing: PASS");

    await agent.deleteKnowledge(document.id);

    console.log("\nCONVERSATION CONTEXT TEST: PASS");
}

runTest().catch(error => {
    console.error("TEST FAILED:", error);
    process.exitCode = 1;
});
