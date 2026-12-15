import { ModelCheckpoint } from "../src/model-checkpoint.js";

const CHECKPOINT = "./models/javis-million-test.json";

async function main() {
    console.log("\n========== JAVIS-AI LIVE TEST ==========\n");

    const engine = await ModelCheckpoint.load(CHECKPOINT);

    console.log("Checkpoint loading: PASS");
    console.log("Vocabulary:", engine.tokenizer.getVocabularySize());

    const prompts = [
        "the man",
        "the king",
        "it was"
    ];

    for (const prompt of prompts) {
        console.log("\nPrompt:", prompt);

        const prediction = engine.predictNext(prompt);

        console.log("Next-token prediction:");
        console.dir(prediction, { depth: 2 });
    }

    console.log("\nJAVIS-AI LIVE TEST: PASS");
}

main().catch(error => {
    console.error("\nJAVIS TEST FAILED:", error);
    process.exitCode = 1;
});
