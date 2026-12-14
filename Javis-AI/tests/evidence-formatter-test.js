import { EvidenceFormatter } from
    "../src/evidence-formatter.js";

function runTest() {
    console.log("SCRATCH-AI EVIDENCE FORMATTER TEST\n");

    const formatter = new EvidenceFormatter();

    const normal = formatter.format("JavaScript uses functions.");

    if (normal !== "JavaScript uses functions.") {
        throw new Error("Normal answer formatting failed");
    }

    console.log("Normal answer formatting: PASS");

    const conflicts = [
        {
            statements: [
                "Python is a programming language.",
                "Python is not a programming language."
            ],
            sources: [
                { id: "1", title: "Python Document A" },
                { id: "2", title: "Python Document B" }
            ]
        }
    ];

    const answer = formatter.format(
        "Python information was retrieved.",
        conflicts
    );

    if (!answer.includes("Conflicting information")) {
        throw new Error("Conflict warning missing");
    }

    console.log("Conflict warning: PASS");

    if (
        !answer.includes("Python Document A") ||
        !answer.includes("Python Document B")
    ) {
        throw new Error("Conflict source attribution failed");
    }

    console.log("Conflict source attribution: PASS");

    if (!answer.includes("Please verify these sources")) {
        throw new Error("Verification advice missing");
    }

    console.log("Evidence verification advice: PASS");

    console.log("\nEVIDENCE FORMATTER TEST: PASS");
}

try {
    runTest();
} catch (error) {
    console.error("TEST FAILED:", error);
    process.exitCode = 1;
}
