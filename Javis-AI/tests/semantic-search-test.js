import { SemanticSearch } from "../src/semantic-search.js";

function runTest() {
    console.log("SCRATCH-AI SEMANTIC SEARCH TEST\n");

    const documents = [
        {
            id: "web",
            title: "Web Page Development",
            content:
                "A web page is created using HTML and CSS. " +
                "Web page development uses JavaScript."
        },
        {
            id: "bridge",
            title: "Website Building",
            content:
                "Developers build websites and create web pages. " +
                "Building a website involves creating web pages."
        },
        {
            id: "cooking",
            title: "Cooking Basics",
            content:
                "Cooking involves preparing food with vegetables, " +
                "spices, heat and cooking equipment."
        }
    ];

    const engine = new SemanticSearch();

    const training = engine.train(documents);

    if (training.documentsTrained !== 3) {
        throw new Error("Document training failed");
    }

    console.log("Corpus training: PASS");

    const embedding = engine.embed("build websites");

    if (!embedding.found || !embedding.vector.length) {
        throw new Error("Text embedding failed");
    }

    console.log("Text embedding: PASS");

    const similarity = engine.cosineSimilarity(
        embedding.vector,
        engine.embed("create web pages").vector
    );

    if (!(similarity > 0)) {
        throw new Error("Related text similarity failed");
    }

    console.log("Related text similarity: PASS");

    const results = engine.search(
        "build websites",
        documents,
        3
    );

    if (!results.length || results[0].id === "cooking") {
        throw new Error("Relevant document retrieval failed");
    }

    console.log("Relevant document retrieval: PASS");
    console.log("Top result:", results[0].title);
    console.log("Similarity:", results[0].semanticScore.toFixed(4));

    console.log("\nSEMANTIC SEARCH TEST: PASS");
}

try {
    runTest();
} catch (error) {
    console.error("TEST FAILED:", error);
    process.exitCode = 1;
}
