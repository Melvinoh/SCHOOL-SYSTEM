import { Transformer } from "../src/transformer.js";

console.log("SCRATCH AI FULL TRANSFORMER GRADIENT TEST");

const transformer = new Transformer(4, 2, 5, 2);

const inputs = [
    [0.4, -0.3, 0.7, 0.2],
    [-0.2, 0.6, 0.1, 0.5]
];

const upstream = [
    [0.3, -0.5, 0.2, 0.4],
    [0.7, 0.2, -0.4, 0.1]
];

const epsilon = 0.00001;
const tolerance = 0.0002;

// Give both Transformer blocks deterministic parameters.
for (let layerIndex = 0; layerIndex < transformer.layers.length; layerIndex++) {
    const block = transformer.layers[layerIndex];
    const offset = layerIndex * 0.01;

    block.attention.outputWeights = Array.from(
        { length: 4 },
        (_, i) => Array.from(
            { length: 4 },
            (_, j) => 0.1 + i * 0.03 - j * 0.015 + offset
        )
    );

    for (const head of block.attention.heads) {
        head.Wq = [
            [0.2 + offset, -0.1],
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

    const ff = block.feedForward;

    ff.W1 = Array.from(
        { length: 4 },
        (_, i) => Array.from(
            { length: 5 },
            (_, j) => 0.01 + i * 0.015 + j * 0.005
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

    block.norm1.gamma = [1.1, 0.9, 1.2, 0.8];
    block.norm1.beta = [0.05, -0.03, 0.02, 0.04];

    block.norm2.gamma = [0.95, 1.15, 0.85, 1.05];
    block.norm2.beta = [-0.02, 0.03, 0.01, -0.04];
}

function objective() {
    const result = transformer.forward(inputs);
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

let passed = true;
let totalChecks = 0;

function check(name, analytical, numerical) {
    totalChecks++;

    const difference = Math.abs(analytical - numerical);
    const success = Number.isFinite(difference) &&
        difference < tolerance;

    if (!success) {
        passed = false;
        console.log(`${name}: FAIL`);
        console.log("  Analytical:", analytical);
        console.log("  Numerical:", numerical);
        console.log("  Difference:", difference);
    }

    return success;
}

function verifyMatrix(name, weights, gradients) {
    for (let i = 0; i < weights.length; i++) {
        for (let j = 0; j < weights[i].length; j++) {
            const numerical = numericalGradient(
                () => weights[i][j],
                value => weights[i][j] = value
            );

            check(
                `${name} [${i}][${j}]`,
                gradients[i][j],
                numerical
            );
        }
    }
}

function verifyVector(name, weights, gradients) {
    for (let i = 0; i < weights.length; i++) {
        const numerical = numericalGradient(
            () => weights[i],
            value => weights[i] = value
        );

        check(
            `${name} [${i}]`,
            gradients[i],
            numerical
        );
    }
}

// Calculate analytical gradients for the entire Transformer.
const gradients = transformer.backward(inputs, upstream);

// Verify parameters in every Transformer block.
for (let layerIndex = 0; layerIndex < transformer.layers.length; layerIndex++) {
    const block = transformer.layers[layerIndex];
    const grad = gradients.layerGradients[layerIndex];

    const prefix = `Layer ${layerIndex}`;

    console.log(`\nVerifying ${prefix}...`);

    // Attention projection.
    verifyMatrix(
        `${prefix} attention output`,
        block.attention.outputWeights,
        grad.attentionGradients.dOutputWeights
    );

    // Attention heads.
    for (let h = 0; h < block.attention.heads.length; h++) {
        const head = block.attention.heads[h];
        const headGrad = grad.attentionGradients.headGradients[h];

        verifyMatrix(`${prefix} head ${h} Wq`, head.Wq, headGrad.dWq);
        verifyMatrix(`${prefix} head ${h} Wk`, head.Wk, headGrad.dWk);
        verifyMatrix(`${prefix} head ${h} Wv`, head.Wv, headGrad.dWv);
    }

    // Feed-forward network.
    const ff = block.feedForward;
    const ffGrad = grad.feedForwardGradients;

    verifyMatrix(`${prefix} FF W1`, ff.W1, ffGrad.dW1);
    verifyMatrix(`${prefix} FF W2`, ff.W2, ffGrad.dW2);

    verifyVector(`${prefix} FF b1`, ff.b1, ffGrad.db1);
    verifyVector(`${prefix} FF b2`, ff.b2, ffGrad.db2);

    // Both normalization layers.
    verifyVector(`${prefix} Norm1 gamma`, block.norm1.gamma, grad.norm1Gradients.dGamma);
    verifyVector(`${prefix} Norm1 beta`, block.norm1.beta, grad.norm1Gradients.dBeta);

    verifyVector(`${prefix} Norm2 gamma`, block.norm2.gamma, grad.norm2Gradients.dGamma);
    verifyVector(`${prefix} Norm2 beta`, block.norm2.beta, grad.norm2Gradients.dBeta);
}

// Verify gradients reaching the original Transformer inputs.
console.log("\nVerifying original input gradients...");

for (let t = 0; t < inputs.length; t++) {
    for (let j = 0; j < inputs[t].length; j++) {
        const numerical = numericalGradient(
            () => inputs[t][j],
            value => inputs[t][j] = value
        );

        check(
            `Input [${t}][${j}]`,
            gradients.inputGradients[t][j],
            numerical
        );
    }
}

console.log(`\nTotal gradient checks: ${totalChecks}`);
console.log(`Passed: ${passed ? totalChecks : "Not all"}`);

if (!passed) {
    console.error("\nFULL TRANSFORMER GRADIENT TEST: FAIL");
    process.exit(1);
}

console.log("\nFULL TRANSFORMER GRADIENT TEST: PASS");
