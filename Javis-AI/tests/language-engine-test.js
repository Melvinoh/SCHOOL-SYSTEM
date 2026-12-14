import { ScratchLanguageEngine } from
    "../src/scratch-language-engine.js";

function assert(condition, message) {
    if (!condition) {
        throw new Error(message);
    }
}

async function runTest() {
    console.log("SCRATCH LANGUAGE ENGINE TEST");

    const engine = new ScratchLanguageEngine({
        embeddingSize: 16,
        numberOfHeads: 4,
        hiddenSize: 32,
        numberOfLayers: 2,
        maxLength: 128
    });

    const trainingText =
        "JavaScript is a programming language. " +
        "Artificial intelligence can process language. " +
        "Neural networks learn patterns from data.";

    const trained = engine.trainTokenizer(trainingText);

    assert(trained.success, "Tokenizer initialization failed");
    console.log("Tokenizer and vocabulary: PASS");

    const result = engine.forward("JavaScript");

    assert(result.tokenIds.length > 0, "Tokenization failed");
    assert(result.predictions.length > 0, "Prediction failed");
    console.log("Embedding and positional encoding: PASS");

    assert(
        result.attentionHistory.length === 2,
        "Transformer layers were not executed"
    );
    console.log("Transformer processing: PASS");

    const prediction = engine.predictNext("JavaScript");

    assert(
        typeof prediction.token === "string",
        "Next-token prediction failed"
    );

    assert(
        prediction.probabilities.length === trained.vocabularySize,
        "Vocabulary probability size mismatch"
    );
    console.log("Language model prediction: PASS");

    const generated = engine.generate("JavaScript", 5);

    assert(
        generated.startsWith("JavaScript"),
        "Text generation lost its prompt"
    );
    console.log("Text generation pipeline: PASS");

    console.log("\nSCRATCH LANGUAGE ENGINE TEST: PASS");
}

runTest().catch(error => {
    console.error("TEST FAILED:", error);
    process.exitCode = 1;
});
