import { SelfAttention } from "../src/self-attention.js";

console.log("SELF ATTENTION TRAINING TEST");

const attention = new SelfAttention(4, 2);

const inputs = [
    [0.2, 0.4, 0.1, 0.3],
    [0.5, 0.1, 0.6, 0.2],
    [0.3, 0.7, 0.2, 0.4]
];

const forward = attention.forward(inputs);

if (
    forward.output.length !== 3 ||
    forward.output.some(vector => vector.length !== 2)
) {
    throw new Error("Forward pass failed");
}

console.log("Attention forward propagation: PASS");

// Verify causal masking.
for (let i = 0; i < 3; i++) {
    for (let j = i + 1; j < 3; j++) {
        if (forward.attentionWeights[i][j] !== 0) {
            throw new Error("Causal masking failed");
        }
    }
}

console.log("Causal masking: PASS");

const outputGradients = [
    [0.1, 0.2],
    [0.2, 0.1],
    [0.3, 0.2]
];

const gradients = attention.backward(inputs, outputGradients);

for (const key of ["dWq", "dWk", "dWv"]) {
    if (
        gradients[key].length !== 4 ||
        gradients[key].some(row =>
            row.length !== 2 ||
            row.some(value => !Number.isFinite(value))
        )
    ) {
        throw new Error(`${key} gradients invalid`);
    }
}

console.log("Query, Key and Value gradients: PASS");

if (
    gradients.inputGradients.length !== 3 ||
    gradients.inputGradients.some(row =>
        row.length !== 4 ||
        row.some(value => !Number.isFinite(value))
    )
) {
    throw new Error("Input gradients invalid");
}

console.log("Input gradient propagation: PASS");

const oldQ = attention.Wq[0][0];
const oldK = attention.Wk[0][0];
const oldV = attention.Wv[0][0];

attention.train(inputs, outputGradients, 0.01);

if (
    oldQ === attention.Wq[0][0] ||
    oldK === attention.Wk[0][0] ||
    oldV === attention.Wv[0][0]
) {
    throw new Error("Attention weights were not updated");
}

console.log("Q, K and V weight updates: PASS");

console.log("\nSELF ATTENTION TRAINING TEST: PASS");
