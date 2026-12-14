import { TransformerBlock } from "../src/transformer-block.js";

console.log("SCRATCH AI TRANSFORMER BLOCK GRADIENT TEST");

const block = new TransformerBlock(4, 2, 5);

// Deterministic attention output projection.
block.attention.outputWeights = [
    [0.2, -0.1, 0.3, 0.15],
    [-0.2, 0.25, 0.1, 0.3],
    [0.15, 0.2, -0.25, 0.1],
    [0.3, -0.15, 0.2, -0.1]
];

// Deterministic attention head weights.
for (let h = 0; h < block.attention.heads.length; h++) {
    const head = block.attention.heads[h];

    head.Wq = [
        [0.2, -0.1],
        [0.1, 0.25],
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

// Deterministic feed-forward parameters.
const ff = block.feedForward;

ff.W1 = Array.from(
    { length: 4 },
    (_, i) => [0.1, -0.08, 0.12, 0.06, -0.04].map(
        (value, j) => value + i * 0.015 + j * 0.005
    )
);

ff.W2 = Array.from(
    { length: 5 },
    (_, i) => Array.from(
        { length: 4 },
        (_, j) => 0.1 + i * 0.025 - j * 0.015
    )
);

ff.b1 = [1, 1, 1, 1, 1];
ff.b2 = [0.1, -0.1, 0.05, 0.2];

// Deterministic normalization parameters.
block.norm1.gamma = [1.1, 0.9, 1.2, 0.8];
block.norm1.beta = [0.05, -0.03, 0.02, 0.04];

block.norm2.gamma = [0.95, 1.15, 0.85, 1.05];
block.norm2.beta = [-0.02, 0.03, 0.01, -0.04];

const inputs = [
    [0.4, -0.3, 0.7, 0.2],
    [-0.2, 0.6, 0.1, 0.5]
];

const upstream = [
    [0.3, -0.5, 0.2, 0.4],
    [0.7, 0.2, -0.4, 0.1]
];

const epsilon = 0.00001;
const tolerance = 0.0001;

function objective() {
    const result = block.forward(inputs);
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

let passed = true;

function verify(name, analytical, getValue, setValue) {
    const numerical = numericalGradient(getValue, setValue);

    if (!check(name, analytical, numerical)) {
        passed = false;
    }
}

function verifyMatrix(name, weights, gradients) {
    for (let i = 0; i < weights.length; i++) {
        for (let j = 0; j < weights[i].length; j++) {
            verify(
                `${name} [${i}][${j}]`,
                gradients[i][j],
                () => weights[i][j],
                value => weights[i][j] = value
            );
        }
    }
}

function verifyVector(name, weights, gradients) {
    for (let i = 0; i < weights.length; i++) {
        verify(
            `${name} [${i}]`,
            gradients[i],
            () => weights[i],
            value => weights[i] = value
        );
    }
}

// Calculate analytical gradients.
const gradients = block.backward(inputs, upstream);

// 1. Attention output projection.
verifyMatrix(
    "Attention output weight",
    block.attention.outputWeights,
    gradients.attentionGradients.dOutputWeights
);

// 2. All attention heads.
for (let h = 0; h < block.attention.heads.length; h++) {
    const head = block.attention.heads[h];
    const grad = gradients.attentionGradients.headGradients[h];

    verifyMatrix(`Head ${h} Wq`, head.Wq, grad.dWq);
    verifyMatrix(`Head ${h} Wk`, head.Wk, grad.dWk);
    verifyMatrix(`Head ${h} Wv`, head.Wv, grad.dWv);
}

// 3. Feed-forward weights and biases.
verifyMatrix("Feed-forward W1", ff.W1, gradients.feedForwardGradients.dW1);
verifyMatrix("Feed-forward W2", ff.W2, gradients.feedForwardGradients.dW2);

verifyVector("Feed-forward b1", ff.b1, gradients.feedForwardGradients.db1);
verifyVector("Feed-forward b2", ff.b2, gradients.feedForwardGradients.db2);

// 4. First normalization layer.
verifyVector("Norm1 gamma", block.norm1.gamma, gradients.norm1Gradients.dGamma);
verifyVector("Norm1 beta", block.norm1.beta, gradients.norm1Gradients.dBeta);

// 5. Second normalization layer.
verifyVector("Norm2 gamma", block.norm2.gamma, gradients.norm2Gradients.dGamma);
verifyVector("Norm2 beta", block.norm2.beta, gradients.norm2Gradients.dBeta);

// 6. Input gradients.
for (let t = 0; t < inputs.length; t++) {
    for (let j = 0; j < inputs[t].length; j++) {
        verify(
            `Input gradient [${t}][${j}]`,
            gradients.inputGradients[t][j],
            () => inputs[t][j],
            value => inputs[t][j] = value
        );
    }
}

if (!passed) {
    console.error("\nTRANSFORMER BLOCK GRADIENT TEST: FAIL");
    process.exit(1);
}

console.log("\nTRANSFORMER BLOCK GRADIENT TEST: PASS");
