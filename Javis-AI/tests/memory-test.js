import { ScratchAgent } from "../src/agent.js";

console.log("SCRATCH-AI MEMORY TEST");

const agent = new ScratchAgent(null, {
    maxMemory: 3
});

// Save messages
agent.remember("user", "Hello");
agent.remember("assistant", "Hello there");
agent.remember("user", "My project is SCRATCH-AI");

console.log("\nConversation memory:");

for (const item of agent.getMemory()) {
    console.log(item.role + ": " + item.content);
}

// Test memory limit
agent.remember("assistant", "Nice project!");

if (agent.getMemory().length !== 3) {
    throw new Error("Memory limit test failed");
}

// Test context
const context = agent.buildContext("What is my project?");

console.log("\nGenerated context:");
console.log(context);

if (!context.includes("What is my project?")) {
    throw new Error("Context generation failed");
}

// Test clearing memory
agent.clearMemory();

if (agent.getMemory().length !== 0) {
    throw new Error("Memory clearing failed");
}

console.log("\nMEMORY TEST: PASS");
