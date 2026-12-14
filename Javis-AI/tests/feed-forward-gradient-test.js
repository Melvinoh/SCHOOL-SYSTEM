import { FeedForward } from "../src/feed-forward.js";

console.log("SCRATCH AI FEED-FORWARD GRADIENT TEST");

const network = new FeedForward(3, 4);

// Deterministic parameters.
network.W1 = [
    [0.2, -0.1, 0.3, 0.15],
    [0.1, 0.25, -0.2, 0.2],
    [-0.15, 0.2, 0.1, -0.25]
];

network.W2 = [
    [0.2, -0.1, 0.3],
    [-0.15, 0.25, 0.1],
    [0.3, 0.1, -0.2],
    [0.1, -0.2, 0.25]
];

network.b1 = [0.5, 0.6, 0.7, 0.8];
network.b2 = [0.02, -0.03, 0.04];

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
    const result = network.forward(inputs);

    let loss = 0;

    for (let t = 0; t < result.output.length; t++) {
        for (let j = 0; j < result.output[t].length; j++) {
            loss += result.output[t][j] * upstream[t][j];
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

const gradients = network.backward(inputs, upstream);

let passed = true;

function verifyMatrix(name, weights, analytical) {
    for (let i = 0; i < weights.length; i++) {
        for (let j = 0; j < weights[i].length; j++) {
            const numerical = numericalGradient(
                () => weights[i][j],
                value => weights[i][j] = value
            );

            if (!check(
                `${name} gradient [${i}][${j}]`,
                analytical[i][j],
                numerical
            )) {
                passed = false;
            }
        }
    }
}

function verifyVector(name, values, analytical) {
    for (let i = 0; i < values.length; i++) {
        const numerical = numericalGradient(
            () => values[i],
            value => values[i] = value
        );

        if (!check(
            `${name} gradient [${i}]`,
            analytical[i],
            numerical
        )) {
            passed = false;
        }
    }
}

// Weight gradients.
verifyMatrix("W1", network.W1, gradients.dW1);
verifyMatrix("W2", network.W2, gradients.dW2);

// Bias gradients.
verifyVector("b1", network.b1, gradients.db1);
verifyVector("b2", network.b2, gradients.db2);

// Input gradients.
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
    console.error("\nFEED-FORWARD GRADIENT TEST: FAIL");
    process.exit(1);
}

console.log("\nFEED-FORWARD GRADIENT TEST: PASS");
