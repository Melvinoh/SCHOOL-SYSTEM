import { LanguageModelHead } from "../src/language-model.js";

console.log("SCRATCH AI LANGUAGE MODEL GRADIENT TEST");

const head = new LanguageModelHead(3, 4);

// Deterministic parameters make the test reproducible.
head.weights = [
    [0.12, -0.23, 0.31, 0.08],
    [-0.17, 0.29, -0.11, 0.21],
    [0.25, 0.14, -0.19, -0.07]
];

head.bias = [0.03, -0.02, 0.01, 0.04];

const input = [0.4, -0.3, 0.7];
const targetId = 2;
const epsilon = 0.00001;
const tolerance = 0.0001;

function calculateLoss(values) {
    const probabilities = head.forward([values])[0].probabilities;
    return -Math.log(probabilities[targetId]);
}

function numericalGradient(getValue, setValue) {
    const original = getValue();

    setValue(original + epsilon);
    const plusLoss = calculateLoss(input);

    setValue(original - epsilon);
    const minusLoss = calculateLoss(input);

    setValue(original);

    return (plusLoss - minusLoss) / (2 * epsilon);
}

function checkGradient(name, analytical, numerical) {
    const difference = Math.abs(analytical - numerical);

    console.log(
        `${name}: ${difference < tolerance ? "PASS" : "FAIL"}`
    );

    console.log(
        `  Analytical: ${analytical.toFixed(8)}`
    );

    console.log(
        `  Numerical:  ${numerical.toFixed(8)}`
    );

    console.log(
        `  Difference: ${difference.toExponential(3)}`
    );

    return difference < tolerance;
}

const gradients = head.backward(input, targetId);

let passed = true;

// 1. Check every output weight gradient.
for (let i = 0; i < head.embeddingSize; i++) {
    for (let j = 0; j < head.vocabSize; j++) {
        const numerical = numericalGradient(
            () => head.weights[i][j],
            value => head.weights[i][j] = value
        );

        const analytical = gradients.weightGradients[i][j];

        if (
            !checkGradient(
                `Weight gradient [${i}][${j}]`,
                analytical,
                numerical
            )
        ) {
            passed = false;
        }
    }
}

// 2. Check every bias gradient.
for (let j = 0; j < head.vocabSize; j++) {
    const numerical = numericalGradient(
        () => head.bias[j],
        value => head.bias[j] = value
    );

    const analytical = gradients.biasGradients[j];

    if (
        !checkGradient(
            `Bias gradient [${j}]`,
            analytical,
            numerical
        )
    ) {
        passed = false;
    }
}

// 3. Check every input gradient.
for (let i = 0; i < head.embeddingSize; i++) {
    const original = input[i];

    input[i] = original + epsilon;
    const plusLoss = calculateLoss(input);

    input[i] = original - epsilon;
    const minusLoss = calculateLoss(input);

    input[i] = original;

    const numerical =
        (plusLoss - minusLoss) / (2 * epsilon);

    const analytical = gradients.inputGradient[i];

    if (
        !checkGradient(
            `Input gradient [${i}]`,
            analytical,
            numerical
        )
    ) {
        passed = false;
    }
}

if (!passed) {
    console.error("\nLANGUAGE MODEL GRADIENT TEST: FAIL");
    process.exit(1);
}

console.log("\nLANGUAGE MODEL GRADIENT TEST: PASS");
