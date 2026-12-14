import { ScratchLanguageEngine } from "../src/scratch-language-engine.js";
import { SequenceTrainer } from "../src/sequence-trainer.js";

console.log("SCRATCH AI FULL TRANSFORMER TRAINING TEST");

const engine = new ScratchLanguageEngine({
    embeddingSize: 8,
    numberOfHeads: 2,
    hiddenSize: 12,
    numberOfLayers: 2,
    maxLength: 32
});

const trainingText =
    "hello world. hello ai. learning neural networks.";

engine.trainTokenizer(trainingText);

console.log("Language engine initialization: PASS");

function snapshot(value) {
    return JSON.stringify(value);
}

function layerParameters(layer) {
    return {
        attentionOutput: layer.attention.outputWeights,

        attentionHeads: layer.attention.heads.map(head => ({
            Wq: head.Wq,
            Wk: head.Wk,
            Wv: head.Wv
        })),

        feedForward: {
            W1: layer.feedForward.W1,
            W2: layer.feedForward.W2,
            b1: layer.feedForward.b1,
            b2: layer.feedForward.b2
        },

        normalization: {
            gamma1: layer.norm1.gamma,
            beta1: layer.norm1.beta,
            gamma2: layer.norm2.gamma,
            beta2: layer.norm2.beta
        }
    };
}

const originalLayers = engine.transformer.layers.map(
    layer => snapshot(layerParameters(layer))
);

const originalEmbeddings = snapshot(engine.embeddings.weights);
const originalHead = snapshot({
    weights: engine.languageHead.weights,
    bias: engine.languageHead.bias
});

const trainer = new SequenceTrainer(engine);

const result = trainer.train(trainingText, {
    epochs: 2,
    learningRate: 0.005
});

if (!result.success) {
    throw new Error("Training failed");
}

console.log("Sequence training: PASS");

for (let i = 0; i < engine.transformer.layers.length; i++) {
    const updated = snapshot(
        layerParameters(engine.transformer.layers[i])
    );

    if (updated === originalLayers[i]) {
        throw new Error(`Transformer layer ${i + 1} was not updated`);
    }

    console.log(`Transformer layer ${i + 1} updates: PASS`);
}

if (snapshot(engine.embeddings.weights) === originalEmbeddings) {
    throw new Error("Token embeddings were not updated");
}

console.log("Token embedding updates: PASS");

const updatedHead = snapshot({
    weights: engine.languageHead.weights,
    bias: engine.languageHead.bias
});

if (updatedHead === originalHead) {
    throw new Error("Language model head was not updated");
}

console.log("Language model head updates: PASS");

if (
    !Number.isFinite(result.finalLoss) ||
    result.finalLoss <= 0
) {
    throw new Error("Invalid training loss");
}

console.log("Training loss calculation: PASS");
console.log("Final loss:", result.finalLoss.toFixed(4));

console.log("\nSCRATCH AI FULL TRANSFORMER TRAINING TEST: PASS");
