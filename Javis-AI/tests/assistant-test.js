import fs from "node:fs/promises";
import { ScratchAgent } from "../src/agent.js";
import { ScratchAssistant } from "../src/assistant.js";

async function runTest() {
    console.log("SCRATCH-AI UNIFIED ASSISTANT TEST\n");

    const agent = new ScratchAgent(null);
    const assistant = new ScratchAssistant(agent);

    const file = agent.persistentMemory.filePath;

    let originalFile = null;

    try {
        originalFile = await fs.readFile(file, "utf8");
    } catch (error) {
        if (error.code !== "ENOENT") throw error;
    }

    try {
        await agent.clearLongTermMemory();

        // Test learning and memory.
        await assistant.process(
            "My project is called SCRATCH-AI."
        );

        const memoryResult = await assistant.process(
            "What is my project called?"
        );

        if (
            memoryResult.source !== "memory" ||
            !memoryResult.answer.includes("SCRATCH-AI")
        ) {
            throw new Error("Memory integration failed");
        }

        console.log("Memory integration: PASS");

        // Test calculator tool.
        const calculatorResult = await assistant.process(
            "What is 25 * 4?"
        );

        if (
            calculatorResult.source !== "tool" ||
            Number(calculatorResult.result) !== 100
        ) {
            throw new Error("Calculator integration failed");
        }

        console.log("Tool integration: PASS");

        // Test approval protection.
        const approvalResult = await assistant.process(
            "Write file approval-test.txt with content Hello"
        );

        if (!approvalResult.requiresApproval) {
            throw new Error("File approval protection failed");
        }

        console.log("Tool approval protection: PASS");

        console.log("\nUNIFIED ASSISTANT TEST: PASS");

    } finally {
        if (originalFile !== null) {
            await fs.writeFile(file, originalFile, "utf8");
        } else {
            await fs.rm(file, { force: true });
        }

        await fs.rm(
            new URL("../workspace/approval-test.txt", import.meta.url),
            { force: true }
        ).catch(() => {});
    }
}

runTest().catch(error => {
    console.error("TEST FAILED:", error);
    process.exitCode = 1;
});
