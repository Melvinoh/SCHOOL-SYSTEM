import assert from "node:assert/strict";
import { unlink } from "node:fs/promises";

import { ScratchLanguageEngine } from "../src/scratch-language-engine.js";
import { SequenceTrainer } from "../src/sequence-trainer.js";
import { ModelCheckpoint } from "../src/model-checkpoint.js";

console.log("SCRATCH AI TRAINED CHECKPOINT TEST\n");

const checkpointPath = "./tests/trained-model.json";

const engine = new ScratchLanguageEngine({
    embeddingSize: 8,
    numberOfHeads: 2,
    hiddenSize: 16,
    numberOfLayers: 2,
    maxLength: 32
});

const trainingText =
    "hello world. scratch ai is learning. " +
    "hello scratch ai. learning with javascript.";

engine.trainTokenizer(trainingText);

console.log("\nLanguage engine initialized: PASS");

const initialSnapshot = ModelCheckpoint.create(engine);

const trainer = new SequenceTrainer(engine);

const trainingResult = trainer.train(trainingText, {
    epochs: 3,
    learningRate: 0.005
});

assert.equal(trainingResult.success, true);
assert.equal(trainingResult.epochs, 3);
assert.ok(Number.isFinite(trainingResult.finalLoss));

console.log("Model training: PASS");
console.log("Training epochs:", trainingResult.epochs);
console.log("Final training loss:", trainingResult.finalLoss.toFixed(4));

const trainedSnapshot = ModelCheckpoint.create(engine);

assert.notDeepEqual(
    trainedSnapshot.parameters,
    initialSnapshot.parameters
);

console.log("Trainable parameters changed: PASS");

const originalOutput = engine.forward("hello");

await ModelCheckpoint.save(engine, checkpointPath);

console.log("Trained model saved: PASS");

const restored = await ModelCheckpoint.load(checkpointPath);

console.log("Trained model restored: PASS");

const restoredSnapshot = ModelCheckpoint.create(restored);

assert.deepEqual(
    restoredSnapshot,
    trainedSnapshot
);

console.log("Every trained parameter restored exactly: PASS");

const restoredOutput = restored.forward("hello");

assert.deepEqual(
    restoredOutput.predictions,
    originalOutput.predictions
);

console.log("Trained predictions preserved: PASS");

assert.equal(
    restored.generate("hello", { maxTokens: 10, greedy: true }),
    engine.generate("hello", { maxTokens: 10, greedy: true })
);

console.log("Generated text preserved: PASS");

await unlink(checkpointPath);

console.log("\nSCRATCH AI TRAINED CHECKPOINT TEST: PASS");
