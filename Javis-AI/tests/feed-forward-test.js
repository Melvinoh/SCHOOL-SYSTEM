
import { FeedForward } from "../src/feed-forward.js";

const inputs = [
    [0.2, 0.4, 0.1, 0.8],
    [0.5, 0.3, 0.7, 0.2],
    [0.9, 0.1, 0.4, 0.6]
];

// Four input dimensions and eight hidden dimensions.
const model = new FeedForward(4, 8);

const result = model.forward(inputs);

console.log("SCRATCH-AI FEED-FORWARD NETWORK");

console.log("\nInput:");
console.log(inputs);

console.log("\nHidden layer output:");

result.hidden.forEach(row => {
    console.log(row.map(x => x.toFixed(4)));
});

console.log("\nFinal output:");

result.output.forEach(row => {
    console.log(row.map(x => x.toFixed(4)));
});

// Verify dimensions.
const validShape =
    result.output.length === inputs.length &&
    result.output.every(
        row => row.length === 4
    );

console.log("\nOutput shape check:");
console.log(validShape ? "PASS" : "FAIL");

// Verify that all outputs are finite.
const finiteValues = result.output.every(
    row => row.every(Number.isFinite)
);

console.log("\nNumerical values check:");
console.log(finiteValues ? "PASS" : "FAIL");
