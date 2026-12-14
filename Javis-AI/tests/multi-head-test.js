
import { MultiHeadAttention } from "../src/multi-head-attention.js";

const embeddings = [
    [0.2, 0.4, 0.1, 0.8],
    [0.5, 0.3, 0.7, 0.2],
    [0.9, 0.1, 0.4, 0.6]
];

const model = new MultiHeadAttention(4, 2);

const result = model.forward(embeddings);

console.log("SCRATCH-AI MULTI-HEAD ATTENTION");

console.log("\nNumber of heads:");
console.log(model.numberOfHeads);

console.log("\nHead size:");
console.log(model.headSize);

console.log("\nAttention weights:");

result.attentionWeights.forEach((head, headIndex) => {
    console.log(`\nHEAD ${headIndex + 1}`);

    head.forEach((row, position) => {
        console.log(
            `Position ${position}:`,
            row.map(value => value.toFixed(4))
        );
    });
});

console.log("\nCombined head output:");
result.combined.forEach(row => {
    console.log(row.map(value => value.toFixed(4)));
});

console.log("\nFinal projected output:");
result.output.forEach(row => {
    console.log(row.map(value => value.toFixed(4)));
});

// Verify output dimensions.
const correctShape =
    result.output.length === embeddings.length &&
    result.output.every(
        row => row.length === model.embeddingSize
    );

console.log("\nOutput shape check:");
console.log(
    correctShape ? "PASS" : "FAIL"
);

// Verify causal masking for every head.
const causalMaskPassed = result.attentionWeights.every(head =>
    head.every((row, i) =>
        row.every((weight, j) =>
            j <= i || weight === 0
        )
    )
);

console.log("\nCausal masking check:");
console.log(
    causalMaskPassed ? "PASS" : "FAIL"
);
