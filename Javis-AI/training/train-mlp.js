
import { NeuralNetwork } from "../src/neural-network.js";

import { xorData } from "../data/xor.js";

// Create network: 2 inputs, 4 hidden, 1 output
const model = new NeuralNetwork(2, 4, 1);

const epochs = 20000;
const learningRate = 0.5;

console.log("SCRATCH-AI MULTI-LAYER TRAINING");
console.log("Architecture: 2 -> 4 -> 1");
console.log("Training XOR problem...\n");

// Training
for (let epoch = 1; epoch <= epochs; epoch++) {

    let totalLoss = 0;

    for (const sample of xorData) {

        const loss = model.train(
            sample.inputs,
            sample.targets,
            learningRate
        );

        totalLoss += loss;
    }

    if (epoch % 2000 === 0) {

        console.log(
            `Epoch ${epoch} | Loss: ${
                (totalLoss / xorData.length).toFixed(6)
            }`
        );
    }
}

// Test predictions
console.log("\nTRAINING COMPLETED");
console.log("\nXOR TEST RESULTS:");

for (const sample of xorData) {

    const result = model.forward(sample.inputs);

    console.log(
        `${sample.inputs.join(" XOR ")} = ${
            result.output[0].toFixed(4)
        } | Expected: ${sample.targets[0]}`
    );
}
