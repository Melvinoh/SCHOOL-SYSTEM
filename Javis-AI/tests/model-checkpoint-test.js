import assert from "node:assert/strict";
import { ScratchLanguageEngine } from "../src/scratch-language-engine.js";
import { ModelCheckpoint } from "../src/model-checkpoint.js";
import { unlink } from "node:fs/promises";

console.log("SCRATCH AI MODEL CHECKPOINT TEST\n");

const checkpointPath = "./tests/test-checkpoint.json";

const original = new ScratchLanguageEngine({
    embeddingSize: 8,
    numberOfHeads: 2,
    hiddenSize: 16,
    numberOfLayers: 2,
    maxLength: 32
});

original.trainTokenizer(
    "hello world. scratch ai is learning."
);

const input = "hello";

const originalOutput = original.forward(input);
const originalSnapshot = ModelCheckpoint.create(original);

console.log("Original model initialized: PASS");

const saveResult = await ModelCheckpoint.save(
    original,
    checkpointPath
);

assert.equal(saveResult.success, true);

console.log("Checkpoint saved: PASS");

const restored = await ModelCheckpoint.load(checkpointPath);

console.log("Checkpoint loaded: PASS");

assert.deepEqual(
    restored.tokenizer.vocab,
    original.tokenizer.vocab
);

console.log("Tokenizer vocabulary restored: PASS");

const restoredSnapshot = ModelCheckpoint.create(restored);

assert.deepEqual(
    restoredSnapshot,
    originalSnapshot
);

console.log("All model parameters restored: PASS");

const restoredOutput = restored.forward(input);

assert.deepEqual(
    restoredOutput.tokenIds,
    originalOutput.tokenIds
);

assert.deepEqual(
    restoredOutput.predictions,
    originalOutput.predictions
);

console.log("Predictions identical after restoration: PASS");

assert.equal(
    restored.generate(input, { maxTokens: 5, greedy: true }),
    original.generate(input, { maxTokens: 5, greedy: true })
);

console.log("Text generation identical: PASS");

await unlink(checkpointPath);

console.log("\nSCRATCH AI MODEL CHECKPOINT TEST: PASS");
