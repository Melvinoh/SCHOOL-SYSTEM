import { TransformerBlock } from "../src/transformer-block.js";

console.log("TRANSFORMER BLOCK TRAINING TEST");

const block = new TransformerBlock(4, 2, 8);

const inputs = [
    [0.2, 0.4, 0.1, 0.3],
    [0.5, 0.1, 0.6, 0.2],
    [0.3, 0.7, 0.2, 0.4]
];

const output = block.forward(inputs);

if (
    output.output.length !== 3 ||
    output.output.some(vector => vector.length !== 4)
) {
    throw new Error("Transformer forward pass failed");
}

console.log("Transformer forward propagation: PASS");

const outputGradients = [
    [0.1, 0.2, 0.1, 0.3],
    [0.2, 0.1, 0.3, 0.1],
    [0.3, 0.2, 0.1, 0.2]
];

const gradients = block.backward(inputs, outputGradients);

if (
    gradients.inputGradients.length !== 3 ||
    gradients.inputGradients.some(vector => vector.length !== 4)
) {
    throw new Error("Input gradients are invalid");
}

if (!gradients.attentionGradients) {
    throw new Error("Attention gradients were not propagated");
}

console.log("Residual and attention gradient propagation: PASS");

function snapshot(values) {
    return JSON.stringify(values);
}

const oldFeedForward = snapshot({
    W1: block.feedForward.W1,
    W2: block.feedForward.W2,
    b1: block.feedForward.b1,
    b2: block.feedForward.b2
});

const oldNormalization = snapshot({
    gamma1: block.norm1.gamma,
    beta1: block.norm1.beta,
    gamma2: block.norm2.gamma,
    beta2: block.norm2.beta
});

block.train(inputs, outputGradients, 0.01);

const newFeedForward = snapshot({
    W1: block.feedForward.W1,
    W2: block.feedForward.W2,
    b1: block.feedForward.b1,
    b2: block.feedForward.b2
});

const newNormalization = snapshot({
    gamma1: block.norm1.gamma,
    beta1: block.norm1.beta,
    gamma2: block.norm2.gamma,
    beta2: block.norm2.beta
});

if (oldFeedForward === newFeedForward) {
    throw new Error("No feed-forward parameters were updated");
}

if (oldNormalization === newNormalization) {
    throw new Error("No normalization parameters were updated");
}

console.log("Feed-forward parameter updates: PASS");
console.log("Normalization parameter updates: PASS");

console.log("\nTRANSFORMER BLOCK TRAINING TEST: PASS");
