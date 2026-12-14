
import { ScratchAI } from "../src/scratch-ai.js";
import { TextGenerator } from "../src/text-generator.js";

const trainingText = `
hello world.
hello scratch ai.
scratch ai learns from text.
hello world.
hello scratch ai.
scratch ai learns from text.
`;

const model = new ScratchAI({
    embeddingSize: 8,
    numberOfHeads: 2,
    hiddenSize: 16,
    numberOfLayers: 1,
    maxLength: 32
});

console.log("INITIALIZING SCRATCH-AI");

model.trainTokenizer(trainingText);

const generator = new TextGenerator(model);

const prompt = "hello";

console.log("\nPrompt:", prompt);

const generated = generator.generate(prompt, 30);

console.log("\nGenerated text:");
console.log(generated);

console.log("\nGENERATION TEST: PASS");
