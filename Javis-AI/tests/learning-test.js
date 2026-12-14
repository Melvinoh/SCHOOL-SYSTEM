import fs from "node:fs/promises";
import { ScratchAgent } from "../src/agent.js";

async function runTest() {
    console.log("SCRATCH-AI LEARNING TEST\n");

    const agent = new ScratchAgent(null);
    const file = agent.persistentMemory.filePath;

    let originalFile = null;

    try {
        originalFile = await fs.readFile(file, "utf8");
    } catch (error) {
        if (error.code !== "ENOENT") throw error;
    }

    try {
        await agent.clearLongTermMemory();

        const first = await agent.learnFromMessage(
            "My project is called SCRATCH-AI."
        );

        if (!first.includes("SCRATCH-AI")) {
            throw new Error("Fact extraction failed");
        }

        console.log("Fact extraction: PASS");

        const duplicate = await agent.learnFromMessage(
            "My project is called SCRATCH-AI."
        );

        if (duplicate.length !== 0) {
            throw new Error("Duplicate prevention failed");
        }

        console.log("Duplicate prevention: PASS");

        await agent.learnFromMessage(
            "I am learning JavaScript."
        );

        const results = await agent.recallMemories(
            "What programming language am I learning?"
        );

        if (!results.some(item =>
            item.content.toLowerCase().includes("javascript")
        )) {
            throw new Error("Agent failed to recall JavaScript");
        }

        console.log("JavaScript recall: PASS");

        const project = await agent.recallMemories(
            "What is my project called?"
        );

        if (!project.some(item =>
            item.content.includes("SCRATCH-AI")
        )) {
            throw new Error("Project recall failed");
        }

        console.log("Project recall: PASS");
        console.log("\nLEARNING TEST: PASS");

    } finally {
        if (originalFile !== null) {
            await fs.writeFile(file, originalFile, "utf8");
        } else {
            await fs.rm(file, { force: true });
        }
    }
}

runTest().catch(error => {
    console.error("TEST FAILED:", error);
    process.exitCode = 1;
});
