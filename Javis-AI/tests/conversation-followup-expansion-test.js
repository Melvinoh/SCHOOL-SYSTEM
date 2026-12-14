import assert from "node:assert/strict";
import { ConversationContext } from "../src/conversation-context.js";

const context = new ConversationContext();

context.update("Explain JavaScript closures", {
    answer: "Closures allow functions to remember variables from their outer scope.",
    sources: [{ title: "JavaScript Closures" }]
});

const tests = [
    "Give me an example.",
    "Why is that important?",
    "Explain it further.",
    "What does it remember?",
    "How does it work?"
];

console.log("SCRATCH-AI FOLLOW-UP EXPANSION TEST\n");

for (const question of tests) {
    assert.equal(
        context.isFollowUp(question),
        true,
        `Failed to recognize: ${question}`
    );

    const resolved = context.resolve(question);

    assert.ok(
        resolved.includes("JavaScript Closures"),
        `Topic missing from: ${resolved}`
    );

    console.log(`${question}: PASS`);
}

const previous = context.getContext();

context.update("Hi", {
    answer: "Hello! How can I help you?"
});

assert.equal(context.getContext().lastTopic, previous.lastTopic);

console.log("Topic preservation: PASS");

console.log("\nFOLLOW-UP EXPANSION TEST: PASS");
