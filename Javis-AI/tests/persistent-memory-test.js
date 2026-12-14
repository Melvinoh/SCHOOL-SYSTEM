import { PersistentMemory } from "../src/persistent-memory.js";

console.log("SCRATCH-AI PERSISTENT MEMORY TEST");

const memory = new PersistentMemory({
    maxMemory: 3
});

// Start with clean memory
await memory.clear();

// Save conversations
await memory.remember("user", "Hello");
await memory.remember("assistant", "Hello there");
await memory.remember("user", "My project is SCRATCH-AI");

console.log("\nSaved memory:");

let saved = await memory.getMemory();

saved.forEach(item => {
    console.log(item.role + ": " + item.content);
});

if (saved.length !== 3) {
    throw new Error("Memory saving failed");
}

// Test memory limit
await memory.remember("assistant", "Nice project!");

saved = await memory.getMemory();

if (saved.length !== 3) {
    throw new Error("Memory limit failed");
}

// Simulate restarting the application
const restartedMemory = new PersistentMemory({
    maxMemory: 3
});

const recovered = await restartedMemory.getMemory();

console.log("\nRecovered after restart:");

recovered.forEach(item => {
    console.log(item.role + ": " + item.content);
});

if (!recovered.some(item =>
    item.content === "My project is SCRATCH-AI"
)) {
    throw new Error("Persistent recovery failed");
}

// Test context generation
const context = await restartedMemory.buildContext(
    "What is my project?"
);

console.log("\nRecovered context:");
console.log(context);

if (!context.includes("My project is SCRATCH-AI")) {
    throw new Error("Context recovery failed");
}

// Clear memory
await restartedMemory.clear();

if ((await restartedMemory.getMemory()).length !== 0) {
    throw new Error("Memory clearing failed");
}

console.log("\nPERSISTENT MEMORY TEST: PASS");
