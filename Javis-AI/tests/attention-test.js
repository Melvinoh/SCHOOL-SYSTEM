
import { SelfAttention } from "../src/self-attention.js";

const embeddings = [
    [0.2, 0.4, 0.1, 0.8],
    [0.5, 0.3, 0.7, 0.2],
    [0.9, 0.1, 0.4, 0.6]
];

const model = new SelfAttention(4, 4);

const result = model.forward(embeddings);

console.log("SCRATCH-AI SELF-ATTENTION TEST");

console.log("\nInput embeddings:");
console.log(embeddings);

console.log("\nAttention weights:");

result.attentionWeights.forEach((row, index) => {
    console.log(
        `Position ${index}:`,
        row.map(value => value.toFixed(4))
    );
});

console.log("\nAttention output:");

result.output.forEach(row => {
    console.log(row.map(value => value.toFixed(4)));
});

// Check that every row sums to approximately 1.
console.log("\nChecking attention probabilities:");

result.attentionWeights.forEach((row, index) => {
    const sum = row.reduce((total, value) => total + value, 0);

    console.log(
        `Position ${index} sum:`,
        sum.toFixed(4)
    );
});

// Check that future positions receive zero attention.
console.log("\nChecking causal masking:");

let causalMaskPassed = true;

for (let i = 0; i < result.attentionWeights.length; i++) {
    for (let j = i + 1; j < result.attentionWeights.length; j++) {
        if (result.attentionWeights[i][j] !== 0) {
            causalMaskPassed = false;
        }
    }
}

console.log(
    causalMaskPassed
        ? "PASS: Future positions are masked."
        : "FAIL: Causal masking is incorrect."
);
