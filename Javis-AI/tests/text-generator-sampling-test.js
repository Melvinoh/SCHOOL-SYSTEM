import { ScratchAI } from "../src/scratch-ai.js";
import { TextGenerator } from "../src/text-generator.js";

const trainingText = `
hello world.
hello scratch ai.
scratch ai learns from text.
transformers learn patterns.
hello world.
hello scratch ai.
transformers learn patterns.
`;

const model = new ScratchAI({
    embeddingSize: 8,
    numberOfHeads: 2,
    hiddenSize: 16,
    numberOfLayers: 1,
    maxLength: 32
});

model.trainTokenizer(trainingText);

const generator = new TextGenerator(model);

console.log("\nTEXT GENERATOR SAMPLING TEST");

const lowTemperature = generator.generate(
    "hello",
    20,
    { temperature: 0.3, topK: 3 }
);

const highTemperature = generator.generate(
    "hello",
    20,
    { temperature: 1.0, topK: 5 }
);

console.log("\nLow temperature:");
console.log(lowTemperature);

console.log("\nHigh temperature:");
console.log(highTemperature);

if (
    typeof lowTemperature !== "string" ||
    typeof highTemperature !== "string" ||
    lowTemperature.length < 5 ||
    highTemperature.length < 5
) {
    throw new Error("Generation failed");
}

console.log("\nTEXT GENERATOR SAMPLING TEST: PASS");
