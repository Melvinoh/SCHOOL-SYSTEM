import { LayerNormalization } from "../src/layer-normalization.js";

console.log("SCRATCH AI LAYER NORMALIZATION GRADIENT TEST");

const norm = new LayerNormalization(3, 1e-5);

norm.gamma = [1.2, 0.8, 1.1];
norm.beta = [0.1, -0.2, 0.05];

const inputs = [
    [0.4, -0.3, 0.7],
    [-0.2, 0.6, 0.1]
];

const upstream = [
    [0.3, -0.5, 0.2],
    [0.7, 0.2, -0.4]
];

const epsilon = 0.00001;
const tolerance = 0.00002;

function objective() {
    const output = norm.forward(inputs);
    let loss = 0;

    for (let t = 0; t < output.length; t++) {
        for (let j = 0; j < output[t].length; j++) {
            loss += output[t][j] * upstream[t][j];
        }
    }

    return loss;
}

function numericalGradient(getValue, setValue) {
    const original = getValue();

    setValue(original + epsilon);
    const plus = objective();

    setValue(original - epsilon);
    const minus = objective();

    setValue(original);

    return (plus - minus) / (2 * epsilon);
}

function check(name, analytical, numerical) {
    const difference = Math.abs(analytical - numerical);
    const passed = difference < tolerance;

    console.log(`${name}: ${passed ? "PASS" : "FAIL"}`);

    if (!passed) {
        console.log("  Analytical:", analytical);
        console.log("  Numerical:", numerical);
        console.log("  Difference:", difference);
    }

    return passed;
}

const gradients = norm.backward(inputs, upstream);

let passed = true;

// Check gamma gradients.
for (let i = 0; i < norm.size; i++) {
    const numerical = numericalGradient(
        () => norm.gamma[i],
        value => norm.gamma[i] = value
    );

    if (!check(
        `Gamma gradient [${i}]`,
        gradients.dGamma[i],
        numerical
    )) {
        passed = false;
    }
}

// Check beta gradients.
for (let i = 0; i < norm.size; i++) {
    const numerical = numericalGradient(
        () => norm.beta[i],
        value => norm.beta[i] = value
    );

    if (!check(
        `Beta gradient [${i}]`,
        gradients.dBeta[i],
        numerical
    )) {
        passed = false;
    }
}

// Check input gradients.
for (let t = 0; t < inputs.length; t++) {
    for (let j = 0; j < inputs[t].length; j++) {
        const numerical = numericalGradient(
            () => inputs[t][j],
            value => inputs[t][j] = value
        );

        if (!check(
            `Input gradient [${t}][${j}]`,
            gradients.inputGradients[t][j],
            numerical
        )) {
            passed = false;
        }
    }
}

if (!passed) {
    console.error("\nLAYER NORMALIZATION GRADIENT TEST: FAIL");
    process.exit(1);
}

console.log("\nLAYER NORMALIZATION GRADIENT TEST: PASS");
