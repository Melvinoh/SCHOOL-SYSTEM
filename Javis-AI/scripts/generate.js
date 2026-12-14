import { ModelCheckpoint } from "../src/model-checkpoint.js";

async function main() {
    const prompt = process.argv[2] ?? "hello scratch ai";
    const maxTokens = Number(process.argv[3] ?? 50);
    const temperature = Number(process.argv[4] ?? 0.8);
    const topK = Number(process.argv[5] ?? 5);

    if (!Number.isInteger(maxTokens) || maxTokens < 1) {
        throw new Error("Maximum tokens must be a positive integer.");
    }

    if (!Number.isFinite(temperature) || temperature <= 0) {
        throw new Error("Temperature must be positive.");
    }

    if (!Number.isInteger(topK) || topK < 1) {
        throw new Error("Top K must be a positive integer.");
    }

    console.log("\nSCRATCH AI TEXT GENERATOR\n");

    const engine = await ModelCheckpoint.load(
        "./models/scratch-ai.json"
    );

    console.log("Model loaded: PASS");
    console.log("Prompt:", prompt);
    console.log("Maximum new characters:", maxTokens);
    console.log("Temperature:", temperature);
    console.log("Top K:", topK);

    const generatedText = engine.generate(prompt, {
        maxTokens,
        temperature,
        topK
    });

    console.log("\n========== GENERATED TEXT ==========\n");
    console.log(generatedText);
    console.log("\n====================================");
    console.log("\nTEXT GENERATION: PASS");
}

main().catch(error => {
    console.error("\nGENERATION FAILED:", error.message);
    process.exitCode = 1;
});
