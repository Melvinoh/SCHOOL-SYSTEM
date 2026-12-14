
import { ScratchAI } from "../src/scratch-ai.js";

const trainingText =
    "hello world. hello scratch ai. " +
    "scratch ai learns from text. " +
    "hello world. hello scratch ai. " +
    "scratch ai learns from text.";

const model = new ScratchAI({
    embeddingSize: 8,
    numberOfHeads: 2,
    hiddenSize: 16,
    numberOfLayers: 1,
    maxLength: 32
});

console.log("SCRATCH-AI LANGUAGE MODEL TRAINING");

model.trainTokenizer(trainingText);

const tokenIds = model.tokenizer.encode(trainingText);
const samples = [];

console.log("\nPreparing training examples...");

// Prepare input vectors and their next-token targets.
for (let i = 1; i < tokenIds.length; i++) {
    const start = Math.max(0, i - model.maxLength);

    const prefix = model.tokenizer.decode(
        tokenIds.slice(start, i)
    );

    const result = model.forward(prefix);

    samples.push({
        input: result.transformed[
            result.transformed.length - 1
        ],
        target: tokenIds[i]
    });
}

console.log("Training examples:", samples.length);

function calculateAverageLoss() {
    let total = 0;

    for (const sample of samples) {
        const result = model.outputHead.forward([
            sample.input
        ])[0];

        total -= Math.log(
            Math.max(
                result.probabilities[sample.target],
                1e-12
            )
        );
    }

    return total / samples.length;
}

const initialLoss = calculateAverageLoss();

console.log("\nInitial loss:", initialLoss.toFixed(4));

const epochs = 30;
const learningRate = 0.05;

for (let epoch = 1; epoch <= epochs; epoch++) {
    let totalLoss = 0;

    for (const sample of samples) {
        totalLoss += model.outputHead.train(
            sample.input,
            sample.target,
            learningRate
        );
    }

    if (epoch % 5 === 0) {
        console.log(
            `Epoch ${epoch} | Loss: ${
                (totalLoss / samples.length).toFixed(4)
            }`
        );
    }
}

const finalLoss = calculateAverageLoss();

console.log("\nTRAINING COMPLETED");
console.log("Initial loss:", initialLoss.toFixed(4));
console.log("Final loss:", finalLoss.toFixed(4));

console.log("\nTesting prediction:");

const prediction = model.predictNext("hello");

console.log("Input: hello");
console.log("Predicted next character:", prediction.token);
