import { readFile } from "node:fs/promises";

import { ModelCheckpoint } from "../src/model-checkpoint.js";
import { SequenceTrainer } from "../src/sequence-trainer.js";

async function main() {
    console.log("\nSCRATCH AI MODEL EVALUATION\n");

    const trainingText = await readFile(
        "./data/training.txt",
        "utf8"
    );

    const validationText = await readFile(
        "./data/validation.txt",
        "utf8"
    );

    console.log("Loading trained checkpoint...");

    const engine = await ModelCheckpoint.load(
        "./models/scratch-ai.json"
    );

    console.log("Model loaded: PASS");

    const trainer = new SequenceTrainer(engine);

    console.log("\nEvaluating training data...");

    const trainingResult = trainer.evaluate(trainingText);

    console.log("\nEvaluating validation data...");

    const validationResult = trainer.evaluate(validationText);

    const trainingPerplexity = Math.exp(trainingResult.loss);
    const validationPerplexity = Math.exp(validationResult.loss);

    console.log("\n========== EVALUATION RESULTS ==========");

    console.log("\nTRAINING DATA");
    console.log("Examples:", trainingResult.examples);
    console.log("Loss:", trainingResult.loss.toFixed(4));
    console.log("Perplexity:", trainingPerplexity.toFixed(4));

    console.log("\nVALIDATION DATA");
    console.log("Examples:", validationResult.examples);
    console.log("Loss:", validationResult.loss.toFixed(4));
    console.log("Perplexity:", validationPerplexity.toFixed(4));

    console.log("\nGENERALIZATION CHECK");

    const difference =
        validationResult.loss - trainingResult.loss;

    console.log(
        "Validation minus training loss:",
        difference.toFixed(4)
    );

    if (
        !Number.isFinite(trainingResult.loss) ||
        !Number.isFinite(validationResult.loss)
    ) {
        throw new Error("Evaluation produced invalid loss.");
    }

    console.log("\nEVALUATION COMPLETED: PASS");
}

main().catch(error => {
    console.error("\nEVALUATION FAILED:", error.message);
    process.exitCode = 1;
});
