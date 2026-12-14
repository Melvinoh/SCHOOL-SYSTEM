
import { Neuron } from "../src/neuron.js";

const neuron = new Neuron(2);

const inputs = [2, 3];

const output = neuron.forward(inputs);

console.log("Inputs:", inputs);
console.log("Weights:", neuron.weights);
console.log("Bias:", neuron.bias);
console.log("Neuron output:", output);
