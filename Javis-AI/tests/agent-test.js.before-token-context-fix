import { ScratchAI } from "../src/scratch-ai.js";
import { ScratchAgent } from "../src/agent.js";

console.log("SCRATCH-AI AGENT TEST");

const trainingText =
    "hello world. hello scratch ai. " +
    "scratch ai learns from text. " +
    "hello world. hello scratch ai.";

const model = new ScratchAI({
    embeddingSize: 8,
    numberOfHeads: 2,
    hiddenSize: 16,
    numberOfLayers: 1,
    maxLength: 32
});

model.trainTokenizer(trainingText);

const agent = new ScratchAgent(model, {
    name: "SCRATCH-AI",
    maxMemory: 5
});

console.log("\nTesting conversation memory...");

agent.remember("user", "Hello");
agent.remember("assistant", "Hello there");

console.log("Memory entries:", agent.getMemory().length);

console.log("\nTesting task management...");

const task = agent.addTask("Learn JavaScript");

agent.completeTask(task.id);

console.log("Task completed:", agent.getTasks()[0].completed);

console.log("\nTesting response generation...");

const response = await agent.chat("hello", {
    maxTokens: 10,
    temperature: 0.7,
    topK: 5
});

console.log("Agent response:", response);

if (
    typeof response !== "string" ||
    response.length === 0 ||
    agent.getMemory().length === 0 ||
    !agent.getTasks()[0].completed
) {
    throw new Error("Agent test failed");
}

console.log("\nSCRATCH-AI AGENT TEST: PASS");
