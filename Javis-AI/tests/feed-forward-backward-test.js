import { FeedForward } from "../src/feed-forward.js";

console.log("SCRATCH-AI FFN BACKPROPAGATION TEST");

const network = new FeedForward(4, 8);

network.W1 = network.W1.map(row => row.map(() => 0.1));
network.W2 = network.W2.map(row => row.map(() => 0.1));

const inputs = [
    [0.2, 0.4, -0.1, 0.3],
    [0.5, -0.2, 0.6, 0.1]
];

const outputGradients = [
    [0.1, -0.2, 0.3, 0.4],
    [-0.1, 0.2, 0.1, -0.3]
];

console.log("\nCalculating gradients...");

const gradients = network.backward(
    inputs,
    outputGradients
);

console.log(
    "Input gradients:",
    gradients.inputGradients.length
);

console.log(
    "W1 gradient dimensions:",
    gradients.dW1.length,
    "x",
    gradients.dW1[0].length
);

console.log(
    "W2 gradient dimensions:",
    gradients.dW2.length,
    "x",
    gradients.dW2[0].length
);

const allGradients = [
    ...gradients.inputGradients.flat(),
    ...gradients.dW1.flat(),
    ...gradients.dW2.flat(),
    ...gradients.db1,
    ...gradients.db2
];

if (!allGradients.every(Number.isFinite)) {
    throw new Error("Invalid gradients detected");
}

const oldW1 = network.W1.map(row => [...row]);
const oldW2 = network.W2.map(row => [...row]);

network.train(inputs, outputGradients, 0.01);

const w1Changed = network.W1.some((row, i) =>
    row.some((weight, j) => weight !== oldW1[i][j])
);

const w2Changed = network.W2.some((row, i) =>
    row.some((weight, j) => weight !== oldW2[i][j])
);

if (!w1Changed || !w2Changed) {
    throw new Error("Feed-forward weights did not update");
}

console.log("\nWeights updated successfully.");
console.log("FFN BACKPROPAGATION TEST: PASS");
