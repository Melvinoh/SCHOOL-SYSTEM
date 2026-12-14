import {
    LayerNormalization,
    residualAdd
} from "../src/layer-normalization.js";

console.log("LAYER NORMALIZATION TRAINING TEST");

const layer = new LayerNormalization(3);

const inputs = [
    [1, 2, 3],
    [2, 4, 6]
];

const gradients = [
    [0.2, -0.1, 0.3],
    [0.1, 0.2, -0.2]
];

const output = layer.forward(inputs);

if (output.length !== 2 || output[0].length !== 3) {
    throw new Error("Forward pass failed");
}

console.log("Forward propagation: PASS");

const backward = layer.backward(inputs, gradients);

if (
    backward.inputGradients.length !== 2 ||
    backward.dGamma.length !== 3 ||
    backward.dBeta.length !== 3
) {
    throw new Error("Backward propagation failed");
}

console.log("Backward propagation: PASS");

const oldGamma = [...layer.gamma];
const oldBeta = [...layer.beta];

layer.train(inputs, gradients, 0.01);

if (
    oldGamma.every((value, i) => value === layer.gamma[i]) ||
    oldBeta.every((value, i) => value === layer.beta[i])
) {
    throw new Error("Normalization parameters were not updated");
}

console.log("Trainable gamma and beta: PASS");

const residual = residualAdd([[1, 2]], [[3, 4]]);

if (residual[0][0] !== 4 || residual[0][1] !== 6) {
    throw new Error("Residual connection failed");
}

console.log("Residual connection: PASS");

console.log("\nLAYER NORMALIZATION TRAINING TEST: PASS");
