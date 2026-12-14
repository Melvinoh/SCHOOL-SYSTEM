import assert from "node:assert/strict";

import { ScratchLanguageEngine } from "../src/scratch-language-engine.js";
import { SequenceTrainer } from "../src/sequence-trainer.js";
import { ModelCheckpoint } from "../src/model-checkpoint.js";

console.log("SCRATCH AI VALIDATION TRAINING TEST\n");

const trainingText =
    "hello world. scratch ai learns javascript. " +
    "transformers learn patterns in text.";

const validationText =
    "hello scratch ai. javascript learns patterns.";

const engine = new ScratchLanguageEngine({
    embeddingSize: 8,
    numberOfHeads: 2,
    hiddenSize: 16,
    numberOfLayers: 2,
    maxLength: 32
});

engine.trainTokenizer(trainingText + validationText);

console.log("Language engine initialized: PASS");

const trainer = new SequenceTrainer(engine);

const beforeEvaluation = ModelCheckpoint.create(engine);

const evaluation = trainer.evaluate(validationText);

const afterEvaluation = ModelCheckpoint.create(engine);

assert.ok(Number.isFinite(evaluation.loss));
assert.ok(evaluation.examples > 0);

assert.deepEqual(
    afterEvaluation.parameters,
    beforeEvaluation.parameters
);

console.log("Validation loss calculation: PASS");
console.log("Validation does not update parameters: PASS");

const result = trainer.train(trainingText, {
    epochs: 5,
    learningRate: 0.005,
    validationText
});

assert.equal(result.success, true);
assert.equal(result.history.length, 5);

for (const record of result.history) {
    assert.ok(Number.isFinite(record.trainingLoss));
    assert.ok(Number.isFinite(record.validationLoss));
    assert.ok(record.validationExamples > 0);
}

assert.ok(Number.isFinite(result.finalLoss));
assert.ok(Number.isFinite(result.finalValidationLoss));

console.log("\nTraining and validation history:");

for (const record of result.history) {
    console.log(
        `Epoch ${record.epoch}: ` +
        `training loss = ${record.trainingLoss.toFixed(4)}, ` +
        `validation loss = ${record.validationLoss.toFixed(4)}`
    );
}

console.log("\nFinal training loss:", result.finalLoss.toFixed(4));
console.log(
    "Final validation loss:",
    result.finalValidationLoss.toFixed(4)
);

console.log("\nSCRATCH AI VALIDATION TRAINING TEST: PASS");
