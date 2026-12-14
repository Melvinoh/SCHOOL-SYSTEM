
import { TrainableNeuron } from "../src/trainable-neuron.js";

import { trainingData } from "../data/training.js";

// Create our neuron
const model = new TrainableNeuron(2);

// Training configuration
const epochs = 3000;
const learningRate = 0.01;

console.log("SCRATCH-AI TRAINING STARTED");

console.log("\nInitial weights:");
console.log(model.weights);

console.log("Initial bias:", model.bias);

// Training loop
for (let epoch = 1; epoch <= epochs; epoch++) {

    let totalLoss = 0;

    for (const sample of trainingData) {

        const loss = model.train(
            sample.inputs,
            sample.target,
            learningRate
        );

        totalLoss += loss;
    }

    const averageLoss =
        totalLoss / trainingData.length;

    if (
        epoch === 1 ||
        epoch % 300 === 0
    ) {
        console.log(
            `Epoch ${epoch} | Loss: ${averageLoss.toFixed(8)}`
        );
    }
}

console.log("\nTRAINING COMPLETED");

console.log("Learned weights:", model.weights);
console.log("Learned bias:", model.bias);

// Test our trained model
const testInput = [2, 3];

const prediction = model.forward(testInput);

console.log("\nTesting model:");

console.log("Input:", testInput);

console.log(
    "Prediction:",
    prediction.toFixed(4)
);

console.log("Expected answer: 14");
