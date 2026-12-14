import { MultiDocumentReasoner } from
    "../src/multi-document-reasoner.js";

function runTest() {
    console.log("SCRATCH-AI MULTI-DOCUMENT REASONING TEST\n");

    const reasoner = new MultiDocumentReasoner();

    const retrieval = {
        passages: [
            {
                id: "html",
                title: "HTML Basics",
                text: "HTML defines the structure of a webpage.",
                score: 0.9
            },
            {
                id: "css",
                title: "CSS Basics",
                text: "CSS controls the appearance of a webpage.",
                score: 0.85
            },
            {
                id: "javascript",
                title: "JavaScript Basics",
                text: "JavaScript adds interactive behavior to webpages.",
                score: 0.8
            },
            {
                id: "html",
                title: "HTML Basics",
                text: "HTML defines the structure of a webpage.",
                score: 0.7
            }
        ]
    };

    const result = reasoner.build(retrieval);

    if (!result.grounded) {
        throw new Error("Evidence synthesis failed");
    }

    console.log("Evidence synthesis: PASS");

    if (result.sourceCount !== 3) {
        throw new Error("Multiple source integration failed");
    }

    console.log("Multiple document integration: PASS");

    if (!result.multiDocument) {
        throw new Error("Multi-document detection failed");
    }

    console.log("Multi-document detection: PASS");

    if (result.documentGroups.length !== 3) {
        throw new Error("Evidence grouping failed");
    }

    console.log("Evidence grouping: PASS");

    if (result.passagesCount === 0 ||
        result.passageCount !== 3) {
        throw new Error("Passage selection failed");
    }

    console.log("Duplicate removal: PASS");
    console.log("Source preservation: PASS");

    const empty = reasoner.build({ passages: [] });

    if (empty.grounded || empty.sourceCount !== 0) {
        throw new Error("Empty evidence protection failed");
    }

    console.log("Empty evidence protection: PASS");

    console.log("\nMULTI-DOCUMENT REASONING TEST: PASS");
}

try {
    runTest();
} catch (error) {
    console.error("TEST FAILED:", error);
    process.exitCode = 1;
}
