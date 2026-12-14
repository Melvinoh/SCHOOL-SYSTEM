import { ScratchAgent } from "../src/agent.js";
import { ScratchAssistant } from "../src/assistant.js";

async function runTest() {
    console.log("SCRATCH-AI ASSISTANT KNOWLEDGE TEST\n");

    const agent = new ScratchAgent(null);
    const assistant = new ScratchAssistant(agent);

    const title = "JavaScript Variables Test";
    const content =
        "JavaScript variables store data. " +
        "The keywords let and const declare variables.";

    const document = await agent.addKnowledge(title, content);

    if (!document) {
        throw new Error("Knowledge document was not added");
    }

    console.log("Knowledge storage: PASS");

    const results = await agent.searchKnowledge(
        "Explain JavaScript variables"
    );

    if (!results.length) {
        throw new Error("Knowledge search failed");
    }

    console.log("Knowledge search: PASS");

    const response = await assistant.process(
        "Explain JavaScript variables"
    );

    if (response.source !== "knowledge") {
        throw new Error(
            `Expected knowledge source, received: ${response.source}`
        );
    }

    if (!response.answer.includes("JavaScript variables")) {
        throw new Error("Assistant did not use the stored knowledge");
    }

    console.log("Assistant knowledge integration: PASS");

    await agent.deleteKnowledge(document.id);

    console.log("Knowledge cleanup: PASS");
    console.log("\nASSISTANT KNOWLEDGE TEST: PASS");
}

runTest().catch(error => {
    console.error("TEST FAILED:", error);
    process.exitCode = 1;
});
