import { MultiHeadAttention } from "../src/multi-head-attention.js";

console.log("MULTI-HEAD ATTENTION TRAINING TEST");

const attention = new MultiHeadAttention(4, 2);

const inputs = [
    [0.2, 0.4, 0.1, 0.3],
    [0.5, 0.1, 0.6, 0.2],
    [0.3, 0.7, 0.2, 0.4]
];

const output = attention.forward(inputs);

if (
    output.output.length !== 3 ||
    output.output.some(row => row.length !== 4)
) {
    throw new Error("Forward propagation failed");
}

console.log("Multi-head forward propagation: PASS");

const outputGradients = [
    [0.1, 0.2, 0.1, 0.3],
    [0.2, 0.1, 0.3, 0.1],
    [0.3, 0.2, 0.1, 0.2]
];

const gradients = attention.backward(inputs, outputGradients);

if (
    gradients.inputGradients.length !== 3 ||
    gradients.headGradients.length !== 2
) {
    throw new Error("Backward propagation failed");
}

console.log("Multi-head gradient propagation: PASS");

const oldProjection = attention.outputWeights[0][0];
const oldQuery = attention.heads[0].Wq[0][0];
const oldKey = attention.heads[1].Wk[0][0];
const oldValue = attention.heads[1].Wv[0][0];

attention.train(inputs, outputGradients, 0.01);

if (attention.outputWeights[0][0] === oldProjection) {
    throw new Error("Output projection was not updated");
}

if (
    attention.heads[0].Wq[0][0] === oldQuery ||
    attention.heads[1].Wk[0][0] === oldKey ||
    attention.heads[1].Wv[0][0] === oldValue
) {
    throw new Error("Attention heads were not updated");
}

console.log("Output projection updates: PASS");
console.log("Individual attention head updates: PASS");

console.log("\nMULTI-HEAD ATTENTION TRAINING TEST: PASS");
