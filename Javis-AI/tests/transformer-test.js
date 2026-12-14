
import { Transformer } from "../src/transformer.js";

const inputs = [
    [0.2, 0.4, 0.1, 0.8],
    [0.5, 0.3, 0.7, 0.2],
    [0.9, 0.1, 0.4, 0.6]
];

const model = new Transformer(
    4,  // Embedding size
    2,  // Attention heads
    8,  // Hidden size
    3   // Transformer layers
);

const result = model.forward(inputs);

console.log("SCRATCH-AI MULTI-LAYER TRANSFORMER");

console.log("\nTransformer layers:", model.numberOfLayers);

console.log("\nOutput:");

result.output.forEach(row => {
    console.log(row.map(x => x.toFixed(4)));
});

const valid =
    result.output.length === inputs.length &&
    result.output.every(row =>
        row.length === 4 &&
        row.every(Number.isFinite)
    );

console.log("\nModel test:", valid ? "PASS" : "FAIL");
