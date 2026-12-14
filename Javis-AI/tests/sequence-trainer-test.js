import { ScratchLanguageEngine } from "../src/scratch-language-engine.js";
import { SequenceTrainer } from "../src/sequence-trainer.js";

console.log("SCRATCH AI SEQUENCE TRAINER TEST");

const trainingText =
    "JavaScript is a programming language. JavaScript uses functions.";

const engine = new ScratchLanguageEngine({
    embeddingSize: 16,
    numberOfHeads: 4,
    hiddenSize: 32,
    numberOfLayers: 2,
    maxLength: 64
});

engine.trainTokenizer(trainingText);

console.log("Language engine initialization: PASS");

const trainer = new SequenceTrainer(engine);

const result = trainer.train(trainingText, {
    epochs: 5,
    learningRate: 0.01
});

if (!result.success) {
    throw new Error("Training did not complete");
}

const expectedExamples = engine.tokenizer.encode(trainingText).length - 1;

if (result.examplesPerEpoch !== expectedExamples) {
    throw new Error("Incorrect training example count");
}

if (result.history.length !== 5) {
    throw new Error("Incorrect number of training epochs");
}

if (!Number.isFinite(result.finalLoss)) {
    throw new Error("Training loss is not finite");
}

console.log("Next-token training: PASS");
console.log("Training epochs:", result.epochs);
console.log("Examples per epoch:", result.examplesPerEpoch);
console.log("Final loss:", result.finalLoss.toFixed(4));

console.log("\nTraining history:");

for (const item of result.history) {
    console.log(
        `Epoch ${item.epoch}: loss = ${item.averageLoss.toFixed(4)}`
    );
}

console.log("\nSCRATCH AI SEQUENCE TRAINER TEST: PASS");
