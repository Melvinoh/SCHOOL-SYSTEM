
import { TransformerBlock } from "../src/transformer-block.js";

const inputs = [
    [0.2, 0.4, 0.1, 0.8],
    [0.5, 0.3, 0.7, 0.2],
    [0.9, 0.1, 0.4, 0.6]
];

const model = new TransformerBlock(4, 2, 8);

const result = model.forward(inputs);

console.log("SCRATCH-AI TRANSFORMER BLOCK");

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

console.log("\nTransformer block test:", valid ? "PASS" : "FAIL");
