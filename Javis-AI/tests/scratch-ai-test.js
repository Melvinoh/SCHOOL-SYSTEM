
import { ScratchAI } from "../src/scratch-ai.js";

const trainingText = `
Hello world.
I am building an artificial intelligence.
Artificial intelligence learns from data.
I am learning how language models work.
SCRATCH AI is my independent project.
`;

const model = new ScratchAI({
    embeddingSize: 16,
    numberOfHeads: 4,
    hiddenSize: 32,
    numberOfLayers: 2,
    maxLength: 128
});

console.log("INITIALIZING SCRATCH-AI...\n");

model.trainTokenizer(trainingText);

console.log("\nVOCABULARY SIZE:");
console.log(model.tokenizer.vocab.length);

const prompt = "Hello";

console.log("\nINPUT:");
console.log(prompt);

const result = model.forward(prompt);

console.log("\nNEXT TOKEN PREDICTION:");

const prediction = model.predictNext(prompt);

console.log("Predicted token:", prediction.token);
console.log("Predicted token ID:", prediction.tokenId);

console.log("\nPROBABILITIES:");

prediction.probabilities.forEach((probability, id) => {
    console.log(
        `${model.tokenizer.decode([id])}: ${probability.toFixed(4)}`
    );
});

console.log("\nSCRATCH-AI TEST: PASS");
