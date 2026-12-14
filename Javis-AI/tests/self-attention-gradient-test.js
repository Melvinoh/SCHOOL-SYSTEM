import { SelfAttention } from "../src/self-attention.js";

console.log("SCRATCH AI SELF-ATTENTION GRADIENT TEST");

const attention = new SelfAttention(3, 2);

// Deterministic weights.
attention.Wq = [
    [0.12, -0.21],
    [0.18, 0.27],
    [-0.14, 0.31]
];

attention.Wk = [
    [-0.17, 0.23],
    [0.29, -0.11],
    [0.16, 0.19]
];

attention.Wv = [
    [0.25, -0.13],
    [-0.22, 0.32],
    [0.11, 0.28]
];

const embeddings = [
    [0.4, -0.3, 0.7],
    [-0.2, 0.6, 0.1],
    [0.5, 0.2, -0.4]
];

const upstream = [
    [0.3, -0.5],
    [0.7, 0.2],
    [-0.4, 0.6]
];

const epsilon = 0.00001;
const tolerance = 0.00002;

function objective() {
    const result = attention.forward(embeddings);

    let loss = 0;

    for (let i = 0; i < result.output.length; i++) {
        for (let j = 0; j < result.output[i].length; j++) {
            loss += result.output[i][j] * upstream[i][j];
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

    console.log(
        `${name}: ${passed ? "PASS" : "FAIL"}`
    );

    if (!passed) {
        console.log("  Analytical:", analytical);
        console.log("  Numerical:", numerical);
        console.log("  Difference:", difference);
    }

    return passed;
}

const gradients = attention.backward(
    embeddings,
    upstream
);

let passed = true;

// Check Query, Key and Value projection weights.
const weightTests = [
    ["Wq", attention.Wq, gradients.dWq],
    ["Wk", attention.Wk, gradients.dWk],
    ["Wv", attention.Wv, gradients.dWv]
];

for (const [name, weights, analyticalGradients] of weightTests) {
    for (let i = 0; i < weights.length; i++) {
        for (let j = 0; j < weights[i].length; j++) {
            const numerical = numericalGradient(
                () => weights[i][j],
                value => weights[i][j] = value
            );

            if (
                !check(
                    `${name} gradient [${i}][${j}]`,
                    analyticalGradients[i][j],
                    numerical
                )
            ) {
                passed = false;
            }
        }
    }
}

// Check input embedding gradients.
for (let i = 0; i < embeddings.length; i++) {
    for (let j = 0; j < embeddings[i].length; j++) {
        const numerical = numericalGradient(
            () => embeddings[i][j],
            value => embeddings[i][j] = value
        );

        if (
            !check(
                `Input gradient [${i}][${j}]`,
                gradients.inputGradients[i][j],
                numerical
            )
        ) {
            passed = false;
        }
    }
}

if (!passed) {
    console.error("\nSELF-ATTENTION GRADIENT TEST: FAIL");
    process.exit(1);
}

console.log("\nSELF-ATTENTION GRADIENT TEST: PASS");
