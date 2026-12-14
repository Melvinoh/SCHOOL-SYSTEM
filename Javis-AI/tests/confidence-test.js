import { AnswerBuilder } from "../src/answer-builder.js";

function runTest() {
    console.log("SCRATCH-AI CONFIDENCE TEST\n");

    const builder = new AnswerBuilder();

    const high = builder.build({
        passages: [
            {
                id: "1",
                title: "JavaScript",
                text: "JavaScript is a programming language.",
                score: 0.9
            },
            {
                id: "1",
                title: "JavaScript",
                text: "JavaScript supports functions.",
                score: 0.8
            }
        ]
    });

    if (high.confidence !== "high") {
        throw new Error("High confidence classification failed");
    }

    console.log("High confidence: PASS");

    const medium = builder.build({
        passages: [
            {
                id: "2",
                title: "Programming",
                text: "Programming involves writing instructions.",
                score: 0.3
            }
        ]
    });

    if (medium.confidence !== "medium") {
        throw new Error("Medium confidence classification failed");
    }

    console.log("Medium confidence: PASS");

    const low = builder.build({
        passages: [
            {
                id: "3",
                title: "Weak Match",
                text: "This is a weak match.",
                score: 0.15
            }
        ]
    });

    if (low.confidence !== "low") {
        throw new Error("Low confidence classification failed");
    }

    console.log("Low confidence: PASS");

    const unknown = builder.build({
        passages: [
            {
                id: "4",
                title: "Unrelated",
                text: "Unrelated information.",
                score: 0.02
            }
        ]
    });

    if (unknown.grounded || unknown.confidence !== "none") {
        throw new Error("Unknown-answer protection failed");
    }

    console.log("Unknown-answer protection: PASS");

    console.log("\nCONFIDENCE TEST: PASS");
}

try {
    runTest();
} catch (error) {
    console.error("TEST FAILED:", error);
    process.exitCode = 1;
}
