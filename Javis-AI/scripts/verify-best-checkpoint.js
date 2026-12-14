import { readFile } from "node:fs/promises";

import { ModelCheckpoint } from "../src/model-checkpoint.js";
import { SequenceTrainer } from "../src/sequence-trainer.js";

async function main() {
    console.log("\nBEST CHECKPOINT VERIFICATION\n");

    const validationText = await readFile(
        "./data/validation.txt",
        "utf8"
    );

    const engine = await ModelCheckpoint.load(
        "./models/scratch-ai.json"
    );

    console.log("Checkpoint loaded: PASS");

    const trainer = new SequenceTrainer(engine);

    const result = trainer.evaluate(validationText);

    const validationLoss = result.loss;

    console.log(
        "Validation examples:",
        result.examples
    );

    console.log(
        "Saved model validation loss:",
        validationLoss.toFixed(4)
    );

    if (!Number.isFinite(validationLoss)) {
        throw new Error("Validation loss is not finite.");
    }

    if (Math.abs(validationLoss - 2.9008) > 0.001) {
        throw new Error(
            "Saved checkpoint does not match the reported best loss."
        );
    }

    console.log("\nBest checkpoint verification: PASS");
}

main().catch(error => {
    console.error("\nVERIFICATION FAILED:", error.message);
    process.exitCode = 1;
});
