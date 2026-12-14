import { readFile, mkdir } from "node:fs/promises";

import { ScratchLanguageEngine } from "../src/scratch-language-engine.js";
import { SequenceTrainer } from "../src/sequence-trainer.js";
import { ModelCheckpoint } from "../src/model-checkpoint.js";

const trainingFile = process.argv[2] ?? "./data/training.txt";
const epochs = Number(process.argv[3] ?? 20);
const learningRate = Number(process.argv[4] ?? 0.003);
const validationFile = process.argv[5] ?? "./data/validation.txt";

const checkpointPath = "./models/scratch-ai.json";

const CONFIG = {
    embeddingSize: 32,
    numberOfHeads: 4,
    hiddenSize: 64,
    numberOfLayers: 2,
    maxLength: 64
};

const patience = 4;
const minDelta = 0.0001;

async function main() {
    console.log("\nSCRATCH AI TRAINING PROGRAM\n");

    if (!Number.isInteger(epochs) || epochs < 1) {
        throw new Error("Epochs must be a positive integer.");
    }

    if (!Number.isFinite(learningRate) || learningRate <= 0) {
        throw new Error("Learning rate must be positive.");
    }

    const trainingText = await readFile(trainingFile, "utf8");
    const validationText = await readFile(validationFile, "utf8");

    if (trainingText.trim().length < 2) {
        throw new Error("Training data is too short.");
    }

    if (validationText.trim().length < 2) {
        throw new Error("Validation data is too short.");
    }

    console.log("Training characters:", Array.from(trainingText).length);
    console.log("Validation characters:", Array.from(validationText).length);
    console.log("Maximum epochs:", epochs);
    console.log("Learning rate:", learningRate);
    console.log("Early stopping patience:", patience);
    console.log("\nMODEL CONFIGURATION");

    console.log(CONFIG);

    const engine = new ScratchLanguageEngine(CONFIG);

    engine.trainTokenizer(trainingText + validationText);

    console.log("\nLanguage engine initialized: PASS");

    const trainer = new SequenceTrainer(engine);

    let bestValidationLoss = Infinity;
    let bestEpoch = 0;
    let epochsWithoutImprovement = 0;

    const history = [];

    await mkdir("./models", { recursive: true });

    for (let epoch = 1; epoch <= epochs; epoch++) {
        const result = trainer.train(trainingText, {
            epochs: 1,
            learningRate,
            validationText
        });

        const record = result.history[0];

        history.push({
            epoch,
            trainingLoss: record.trainingLoss,
            validationLoss: record.validationLoss
        });

        console.log(
            `Epoch ${epoch}: ` +
            `training loss = ${record.trainingLoss.toFixed(4)}, ` +
            `validation loss = ${record.validationLoss.toFixed(4)}`
        );

        if (
            record.validationLoss <
            bestValidationLoss - minDelta
        ) {
            bestValidationLoss = record.validationLoss;
            bestEpoch = epoch;
            epochsWithoutImprovement = 0;

            await ModelCheckpoint.save(engine, checkpointPath);

            console.log("  Best checkpoint saved.");
        } else {
            epochsWithoutImprovement++;

            console.log(
                `  No meaningful improvement: ` +
                `${epochsWithoutImprovement}/${patience}`
            );
        }

        if (epochsWithoutImprovement >= patience) {
            console.log("\nEarly stopping triggered.");
            break;
        }
    }

    console.log("\nTRAINING SUMMARY");
    console.log("Completed epochs:", history.length);
    console.log("Best epoch:", bestEpoch);
    console.log(
        "Best validation loss:",
        bestValidationLoss.toFixed(4)
    );

    console.log("\nBest model saved:", checkpointPath);

    console.log("\nSCRATCH AI TRAINING PROGRAM: PASS");
}

main().catch(error => {
    console.error("\nTRAINING FAILED:", error.message);
    process.exitCode = 1;
});
