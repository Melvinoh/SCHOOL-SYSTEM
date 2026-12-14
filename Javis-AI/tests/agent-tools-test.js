import { ScratchAgent } from "../src/agent.js";

console.log("SCRATCH-AI AGENT TOOLS TEST");

const agent = new ScratchAgent(null);

// Calculator test
const calculation = await agent.processToolRequest(
    "What is 25 * 4?"
);

console.log("Calculation:", calculation.result?.result);

if (!calculation.success || calculation.result.result !== 100) {
    throw new Error("Calculator test failed");
}

// Time test
const time = await agent.processToolRequest(
    "What time is it?"
);

console.log("Time:", time.result?.time);

if (!time.success) {
    throw new Error("Time test failed");
}

// File listing test
const files = await agent.processToolRequest(
    "Show me my files"
);

console.log("Files:", files.result?.files);

if (!files.success) {
    throw new Error("File listing test failed");
}

// Approval test
const write = await agent.processToolRequest(
    "Write file demo.txt with content Hello AI"
);

console.log("Approval required:", write.requiresApproval);

if (!write.requiresApproval) {
    throw new Error("Approval protection failed");
}

// Approved writing test
const saved = await agent.processToolRequest(
    "Write file demo.txt with content Hello AI",
    { approved: true }
);

if (!saved.success) {
    throw new Error("Approved file writing failed");
}

console.log("\nAGENT TOOLS TEST: PASS");
