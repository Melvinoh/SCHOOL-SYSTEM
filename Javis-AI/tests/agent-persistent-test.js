import fs from "node:fs/promises";
import { ScratchAgent } from "../src/agent.js";

async function runTest() {
    console.log("SCRATCH-AI AGENT PERSISTENT MEMORY TEST\n");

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

        await agent.rememberLongTerm(
            "user",
            "My project is called SCRATCH-AI."
        );

        await agent.rememberLongTerm(
            "assistant",
            "I will use that project name."
        );

        const memories = await agent.getLongTermMemory();

        if (memories.length !== 2) {
            throw new Error("Memory saving failed");
        }

        const context = await agent.buildLongTermContext(
            "What is my project called?"
        );

        if (!context.includes("SCRATCH-AI")) {
            throw new Error("Context retrieval failed");
        }

        const secondAgent = new ScratchAgent(null);
        const restored = await secondAgent.getLongTermMemory();

        if (restored.length !== 2) {
            throw new Error("Memory did not survive agent recreation");
        }

        await secondAgent.clearLongTermMemory();

        if ((await secondAgent.getLongTermMemory()).length !== 0) {
            throw new Error("Memory clearing failed");
        }

        console.log("Memory saving: PASS");
        console.log("Context retrieval: PASS");
        console.log("Memory persistence: PASS");
        console.log("Memory clearing: PASS");
        console.log("\nAGENT PERSISTENT MEMORY TEST: PASS");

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
