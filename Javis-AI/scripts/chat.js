import readline from "node:readline/promises";
import { stdin, stdout } from "node:process";

import { ModelCheckpoint } from "../src/model-checkpoint.js";

async function main() {
    const engine = await ModelCheckpoint.load(
        "./models/scratch-ai.json"
    );

    const rl = readline.createInterface({
        input: stdin,
        output: stdout
    });

    let temperature = 0.8;
    let topK = 5;
    let maxTokens = 80;

    console.log("\n================================");
    console.log("          SCRATCH AI");
    console.log("================================");
    console.log("Trained model loaded successfully.");
    console.log("\nCommands:");
    console.log("/temperature 0.8");
    console.log("/topk 5");
    console.log("/length 80");
    console.log("/settings");
    console.log("/exit\n");

    try {
        while (true) {
            const input = (
                await rl.question("You: ")
            ).trim();

            if (!input) continue;

            if (input === "/exit") break;

            if (input === "/settings") {
                console.log("\nGeneration settings:");
                console.log("Temperature:", temperature);
                console.log("Top-k:", topK);
                console.log("Max tokens:", maxTokens);
                console.log();
                continue;
            }

            if (input.startsWith("/temperature ")) {
                const value = Number(input.split(/\s+/)[1]);

                if (!Number.isFinite(value) || value <= 0) {
                    console.log("Invalid temperature.\n");
                    continue;
                }

                temperature = value;
                console.log("Temperature updated.\n");
                continue;
            }

            if (input.startsWith("/topk ")) {
                const value = Number(input.split(/\s+/)[1]);

                if (!Number.isInteger(value) || value < 1) {
                    console.log("Invalid top-k value.\n");
                    continue;
                }

                topK = value;
                console.log("Top-k updated.\n");
                continue;
            }

            if (input.startsWith("/length ")) {
                const value = Number(input.split(/\s+/)[1]);

                if (!Number.isInteger(value) || value < 1) {
                    console.log("Invalid generation length.\n");
                    continue;
                }

                maxTokens = value;
                console.log("Generation length updated.\n");
                continue;
            }

            try {
                const response = engine.generate(input, {
                    maxTokens,
                    temperature,
                    topK
                });

                console.log("\nSCRATCH AI:", response, "\n");
            } catch (error) {
                console.log("Generation error:", error.message);
            }
        }
    } finally {
        rl.close();
    }

    console.log("\nSCRATCH AI stopped.");
}

main().catch(error => {
    console.error("Startup error:", error.message);
    process.exitCode = 1;
});
