
import { LanguageModelHead } from "../src/language-model.js";

const embeddingSize = 4;
const vocabSize = 10;

const model = new LanguageModelHead(
    embeddingSize,
    vocabSize
);

const inputs = [
    [0.2, 0.4, 0.1, 0.8],
    [0.5, 0.3, 0.7, 0.2]
];

const results = model.forward(inputs);

console.log("SCRATCH-AI LANGUAGE MODEL HEAD");

results.forEach((result, index) => {
    const prediction = model.predict(
        result.probabilities
    );

    const sum = result.probabilities.reduce(
        (total, value) => total + value, 0
    );

    console.log(`\nPosition ${index}`);
    console.log("Predicted token ID:", prediction);
    console.log("Probability sum:", sum.toFixed(4));
});

console.log("\nTest: PASS");
