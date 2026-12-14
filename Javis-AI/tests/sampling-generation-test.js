import assert from "node:assert/strict";
import { ModelCheckpoint } from "../src/model-checkpoint.js";

console.log("SCRATCH AI SAMPLING GENERATION TEST\n");

const engine = await ModelCheckpoint.load(
    "./models/scratch-ai.json"
);

console.log("Saved model loaded: PASS");

const prediction = engine.predictNext("hello");

assert.ok(prediction.probabilities.length > 0);

console.log("Next-token probabilities: PASS");

const sampledId = engine.sampleNextToken(
    prediction.probabilities,
    {
        temperature: 0.8,
        topK: 5
    }
);

assert.ok(Number.isInteger(sampledId));
assert.ok(sampledId >= 0);
assert.ok(sampledId < engine.tokenizer.vocab.length);

console.log("Temperature and top-k sampling: PASS");

const output = engine.generate("hello", {
    maxTokens: 30,
    temperature: 0.8,
    topK: 5
});

assert.ok(output.startsWith("hello"));
const promptTokenCount =
    engine.tokenizer.encode("hello").length;

const generatedTokenCount =
    engine.tokenizer.encode(output).length;

assert.ok(
    generatedTokenCount <= promptTokenCount + 30,
    "Generation exceeded the requested token limit"
);

console.log("Sampled text generation: PASS");
console.log("\nGenerated output:");
console.log(output);

console.log("\nSCRATCH AI SAMPLING GENERATION TEST: PASS");
