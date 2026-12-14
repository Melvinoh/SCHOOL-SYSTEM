
import { ToolSelector } from "../src/tool-selector.js";

console.log("SCRATCH-AI TOOL SELECTOR TEST");

const selector = new ToolSelector();

const requests = [
    "What is 25 * 4?",
    "What time is it?",
    "Show me my files",
    "Read notes.txt",
    "Write file notes.txt with content Hello SCRATCH-AI",
    "Delete notes.txt"
];

for (const request of requests) {
    const result = selector.select(request);

    console.log("\nUser:", request);
    console.log("Selected:", result?.tool ?? "No tool");

    if (!result) {
        throw new Error("Tool selection failed");
    }
}

// Test unknown request
const unknown = selector.select(
    "Tell me an interesting story"
);

if (unknown !== null) {
    throw new Error("Unknown request test failed");
}

// Test approval requirement
const write = selector.select(
    "Write file notes.txt with content Hello"
);

if (!write.requiresApproval) {
    throw new Error("Write approval check failed");
}

console.log("\nTOOL SELECTOR TEST: PASS");
