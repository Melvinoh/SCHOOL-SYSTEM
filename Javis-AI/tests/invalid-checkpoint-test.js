import assert from "node:assert/strict";
import { writeFile, unlink } from "node:fs/promises";

import { ModelCheckpoint } from "../src/model-checkpoint.js";

console.log("SCRATCH AI INVALID CHECKPOINT TEST\n");

const file = "./tests/invalid-model.json";

try {
    await writeFile(file, JSON.stringify({
        format: "WRONG_FORMAT",
        version: 1
    }));

    await assert.rejects(
        ModelCheckpoint.load(file)
    );

    console.log("Invalid checkpoint format rejected: PASS");

    await writeFile(file, JSON.stringify({
        format: "SCRATCH_AI_CHECKPOINT",
        version: 999
    }));

    await assert.rejects(
        ModelCheckpoint.load(file)
    );

    console.log("Unsupported checkpoint version rejected: PASS");

    await writeFile(file, "this is not valid JSON");

    await assert.rejects(
        ModelCheckpoint.load(file)
    );

    console.log("Corrupted JSON rejected: PASS");

    console.log("\nSCRATCH AI INVALID CHECKPOINT TEST: PASS");
} finally {
    await unlink(file).catch(() => {});
}
