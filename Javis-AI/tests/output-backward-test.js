import { LanguageModelHead } from "../src/language-model.js";

console.log("SCRATCH-AI BACKPROPAGATION TEST");

const embeddingSize = 4;
const vocabSize = 6;

const head = new LanguageModelHead(
    embeddingSize,
    vocabSize
);

const input = [0.2, -0.1, 0.5, 0.3];
const targetId = 2;

console.log("\nCalculating gradients...");

const result = head.backward(input, targetId);

console.log("Loss:", result.loss.toFixed(4));

console.log(
    "Input gradient:",
    result.inputGradient
);

console.log(
    "Weight gradient dimensions:",
    result.weightGradients.length,
    "x",
    result.weightGradients[0].length
);

console.log(
    "Bias gradient size:",
    result.biasGradients.length
);

const allFinite = [
    ...result.inputGradient,
    ...result.weightGradients.flat(),
    ...result.biasGradients
].every(Number.isFinite);

if (
    !allFinite ||
    result.inputGradient.length !== embeddingSize ||
    result.weightGradients.length !== embeddingSize ||
    result.biasGradients.length !== vocabSize
) {
    throw new Error("Backpropagation test failed");
}

console.log("\nBACKPROPAGATION TEST: PASS");
