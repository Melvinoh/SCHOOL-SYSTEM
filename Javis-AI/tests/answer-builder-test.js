import { AnswerBuilder } from "../src/answer-builder.js";

function runTest() {
    console.log("SCRATCH-AI ANSWER BUILDER TEST\n");

    const builder = new AnswerBuilder();

    const retrieval = {
        passages: [
            {
                id: "doc1",
                title: "JavaScript",
                text: "JavaScript supports functions.",
                score: 0.9
            },
            {
                id: "doc1",
                title: "JavaScript",
                text: "JavaScript supports functions.",
                score: 0.8
            },
            {
                id: "doc2",
                title: "Programming",
                text: "Functions can be reused.",
                score: 0.7
            },
            {
                id: "doc3",
                title: "Unrelated",
                text: "Unrelated information.",
                score: 0.01
            }
        ]
    };

    const result = builder.build(retrieval);

    if (!result.grounded) {
        throw new Error("Grounded answer generation failed");
    }

    console.log("Answer construction: PASS");

    if (result.passageCount !== 2) {
        throw new Error("Duplicate removal or filtering failed");
    }

    console.log("Duplicate removal: PASS");
    console.log("Passage filtering: PASS");

    if (result.sources.length !== 2) {
        throw new Error("Source tracking failed");
    }

    console.log("Source tracking: PASS");

    const empty = builder.build({ passages: [] });

    if (empty.grounded) {
        throw new Error("Empty knowledge should not be grounded");
    }

    console.log("Unknown-answer protection: PASS");

    console.log("\nANSWER BUILDER TEST: PASS");
}

try {
    runTest();
} catch (error) {
    console.error("TEST FAILED:", error);
    process.exitCode = 1;
}
