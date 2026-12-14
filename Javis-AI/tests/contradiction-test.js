import { ContradictionDetector } from
    "../src/contradiction-detector.js";

function runTest() {
    console.log("SCRATCH-AI CONTRADICTION TEST\n");

    const detector = new ContradictionDetector();

    const conflict = detector.compare(
        "JavaScript is a programming language.",
        "JavaScript is not a programming language."
    );

    if (!conflict.contradiction) {
        throw new Error("Contradiction was not detected");
    }

    console.log("Opposite statements: PASS");

    const agreement = detector.compare(
        "JavaScript is a programming language.",
        "JavaScript is a popular programming language."
    );

    if (agreement.contradiction) {
        throw new Error("Agreement incorrectly flagged");
    }

    console.log("Agreement recognition: PASS");

    const passages = [
        {
            id: "doc1",
            title: "Document One",
            text: "Python is a programming language."
        },
        {
            id: "doc2",
            title: "Document Two",
            text: "Python is not a programming language."
        },
        {
            id: "doc3",
            title: "Document Three",
            text: "HTML structures webpages."
        }
    ];

    const conflicts = detector.detect(passages);

    if (conflicts.length !== 1) {
        throw new Error("Conflict grouping failed");
    }

    console.log("Multiple document conflict detection: PASS");

    if (conflicts[0].sources.length !== 2) {
        throw new Error("Conflict source tracking failed");
    }

    console.log("Conflict source tracking: PASS");

    console.log("\nCONTRADICTION TEST: PASS");
}

try {
    runTest();
} catch (error) {
    console.error("TEST FAILED:", error);
    process.exitCode = 1;
}
