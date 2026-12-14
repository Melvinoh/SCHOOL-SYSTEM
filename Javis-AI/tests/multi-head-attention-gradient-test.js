import { MultiHeadAttention } from "../src/multi-head-attention.js";

console.log("SCRATCH AI MULTI-HEAD ATTENTION GRADIENT TEST");

const attention = new MultiHeadAttention(4, 2);

// Deterministic output projection weights.
attention.outputWeights = [
    [0.2, -0.1, 0.3, 0.15],
    [-0.2, 0.25, 0.1, 0.3],
    [0.15, 0.2, -0.25, 0.1],
    [0.3, -0.15, 0.2, -0.1]
];

// Deterministic weights for both attention heads.
for (let h = 0; h < attention.heads.length; h++) {
    const head = attention.heads[h];

    head.Wq = [
        [0.2 + h * 0.03, -0.1],
        [0.1, 0.25 + h * 0.02],
        [-0.15, 0.2],
        [0.3, -0.2]
    ];

    head.Wk = [
        [0.1, 0.2],
        [-0.2, 0.15],
        [0.25, -0.1],
        [0.2, 0.3]
    ];

    head.Wv = [
        [0.3, -0.1],
        [0.15, 0.2],
        [-0.2, 0.25],
        [0.1, 0.3]
    ];
}

const embeddings = [
    [0.4, -0.3, 0.7, 0.2],
    [-0.2, 0.6, 0.1, 0.5]
];

const upstream = [
    [0.3, -0.5, 0.2, 0.4],
    [0.7, 0.2, -0.4, 0.1]
];

const epsilon = 0.00001;
const tolerance = 0.00005;

function objective() {
    const result = attention.forward(embeddings);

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

// Calculate analytical gradients.
const gradients = attention.backward(embeddings, upstream);

let passed = true;

// 1. Check output projection gradients.
for (let i = 0; i < attention.outputWeights.length; i++) {
    for (let j = 0; j < attention.embeddingSize; j++) {
        const numerical = numericalGradient(
            () => attention.outputWeights[i][j],
            value => attention.outputWeights[i][j] = value
        );

        if (!check(
            `Output weight [${i}][${j}]`,
            gradients.dOutputWeights[i][j],
            numerical
        )) {
            passed = false;
        }
    }
}

// 2. Check Q, K and V gradients for every head.
const weightNames = ["Wq", "Wk", "Wv"];
const gradientNames = ["dWq", "dWk", "dWv"];

for (let h = 0; h < attention.heads.length; h++) {
    const head = attention.heads[h];
    const headGradients = gradients.headGradients[h];

    for (let w = 0; w < weightNames.length; w++) {
        const weights = head[weightNames[w]];
        const analyticalWeights = headGradients[gradientNames[w]];

        for (let i = 0; i < weights.length; i++) {
            for (let j = 0; j < weights[i].length; j++) {
                const numerical = numericalGradient(
                    () => weights[i][j],
                    value => weights[i][j] = value
                );

                if (!check(
                    `Head ${h} ${weightNames[w]} [${i}][${j}]`,
                    analyticalWeights[i][j],
                    numerical
                )) {
                    passed = false;
                }
            }
        }
    }
}

// 3. Check input gradients.
for (let t = 0; t < embeddings.length; t++) {
    for (let j = 0; j < embeddings[t].length; j++) {
        const numerical = numericalGradient(
            () => embeddings[t][j],
            value => embeddings[t][j] = value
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
    console.error("\nMULTI-HEAD ATTENTION GRADIENT TEST: FAIL");
    process.exit(1);
}

console.log("\nMULTI-HEAD ATTENTION GRADIENT TEST: PASS");
