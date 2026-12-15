import { readFile, mkdir, access } from "node:fs/promises";
import { performance } from "node:perf_hooks";

import { ScratchLanguageEngine } from "../src/scratch-language-engine.js";
import { SequenceTrainer } from "../src/sequence-trainer.js";
import { ModelCheckpoint } from "../src/model-checkpoint.js";

const TRAINING_FILE = "./data/corpus/processed/training.txt";
const VALIDATION_FILE = "./data/corpus/processed/validation.txt";
const CHECKPOINT = "./models/javis-million-test.json";

const TRAIN_TOKENS = 64;
const VALIDATION_TOKENS = 16;

const CONFIG = {
    embeddingSize: 16,
    numberOfHeads: 4,
    hiddenSize: 32,
    numberOfLayers: 1,
    maxLength: 16
};

async function main() {
    console.log("\n========== JAVIS CORPUS TRAINING ==========\n");

    try {
        await access(CHECKPOINT);

        throw new Error(
            `${CHECKPOINT} already exists. Refusing to overwrite it.`
        );
    } catch (error) {
        if (error.message.includes("Refusing to overwrite")) {
            throw error;
        }
    }

    const trainingText = await readFile(TRAINING_FILE, "utf8");
    const validationText = await readFile(VALIDATION_FILE, "utf8");

    console.log("Training corpus characters:", trainingText.length);
    console.log("Validation characters:", validationText.length);

    const engine = new ScratchLanguageEngine(CONFIG);

    console.log("\nBuilding vocabulary from the complete corpus...");

    engine.trainTokenizer(trainingText + " " + validationText);

    console.log("Vocabulary size:", engine.tokenizer.getVocabularySize());

    const trainingTokens = engine.tokenizer
        .tokenize(trainingText)
        .slice(0, TRAIN_TOKENS);

    const validationTokens = engine.tokenizer
        .tokenize(validationText)
        .slice(0, VALIDATION_TOKENS);

    const trainingBatch = trainingTokens.join(" ");
    const validationBatch = validationTokens.join(" ");

    console.log("Training batch tokens:", trainingTokens.length);
    console.log("Validation batch tokens:", validationTokens.length);

    console.log("\nModel configuration:", CONFIG);

    const trainer = new SequenceTrainer(engine);

    console.log("\nStarting actual corpus training...");

    const start = performance.now();

    const result = trainer.train(trainingBatch, {
        epochs: 1,
        learningRate: 0.001,
        validationText: validationBatch
    });

    const elapsed = (performance.now() - start) / 1000;

    console.log("\nTraining completed.");
    console.log("Training examples:", result.examplesPerEpoch);
    console.log("Training loss:", result.finalLoss.toFixed(6));
    console.log(
        "Validation loss:",
        result.finalValidationLoss.toFixed(6)
    );
    console.log("Training time:", elapsed.toFixed(2), "seconds");

    await mkdir("./models", { recursive: true });

    await ModelCheckpoint.save(engine, CHECKPOINT);

    console.log("\nCheckpoint saved:", CHECKPOINT);
    console.log("Vocabulary:", engine.tokenizer.getVocabularySize());
    console.log("\nJAVIS CORPUS TRAINING TEST: PASS");
}

main().catch(error => {
    console.error("\nTRAINING FAILED:", error);
    process.exitCode = 1;
});
