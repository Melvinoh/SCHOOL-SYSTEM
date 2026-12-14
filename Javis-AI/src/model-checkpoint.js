import { readFile, writeFile, rename } from "node:fs/promises";
import { ScratchLanguageEngine } from "./scratch-language-engine.js";

const FORMAT = "SCRATCH_AI_CHECKPOINT";
const VERSION = 2;

function cloneVector(vector, label) {
    if (
        !Array.isArray(vector) ||
        vector.length === 0 ||
        vector.some(value => !Number.isFinite(value))
    ) {
        throw new Error(`Invalid vector: ${label}`);
    }

    return [...vector];
}

function cloneMatrix(matrix, label) {
    if (!Array.isArray(matrix) || matrix.length === 0) {
        throw new Error(`Invalid matrix: ${label}`);
    }

    const width = matrix[0]?.length;

    if (
        !Number.isInteger(width) ||
        width < 1 ||
        matrix.some(row =>
            !Array.isArray(row) ||
            row.length !== width ||
            row.some(value => !Number.isFinite(value))
        )
    ) {
        throw new Error(`Invalid matrix dimensions or values: ${label}`);
    }

    return matrix.map(row => [...row]);
}

function restoreVector(target, source, label) {
    if (
        !Array.isArray(source) ||
        source.length !== target.length ||
        source.some(value => !Number.isFinite(value))
    ) {
        throw new Error(`Checkpoint vector mismatch: ${label}`);
    }

    for (let i = 0; i < target.length; i++) {
        target[i] = source[i];
    }
}

function restoreMatrix(target, source, label) {
    if (
        !Array.isArray(source) ||
        source.length !== target.length
    ) {
        throw new Error(`Checkpoint matrix row mismatch: ${label}`);
    }

    for (let i = 0; i < target.length; i++) {
        if (
            !Array.isArray(source[i]) ||
            source[i].length !== target[i].length ||
            source[i].some(value => !Number.isFinite(value))
        ) {
            throw new Error(`Checkpoint matrix column mismatch: ${label}`);
        }
    }

    for (let i = 0; i < target.length; i++) {
        for (let j = 0; j < target[i].length; j++) {
            target[i][j] = source[i][j];
        }
    }
}

function captureNormalization(norm) {
    return {
        gamma: cloneVector(norm.gamma, "normalization gamma"),
        beta: cloneVector(norm.beta, "normalization beta"),
        epsilon: norm.epsilon
    };
}

function restoreNormalization(norm, saved, label) {
    if (
        !saved ||
        !Number.isFinite(saved.epsilon) ||
        saved.epsilon <= 0
    ) {
        throw new Error(`Invalid normalization checkpoint: ${label}`);
    }

    restoreVector(norm.gamma, saved.gamma, `${label}.gamma`);
    restoreVector(norm.beta, saved.beta, `${label}.beta`);

    norm.epsilon = saved.epsilon;
}

function captureTransformerBlock(block) {
    return {
        attention: {
            outputWeights: cloneMatrix(
                block.attention.outputWeights,
                "attention output weights"
            ),

            heads: block.attention.heads.map((head, index) => ({
                Wq: cloneMatrix(head.Wq, `head ${index} Wq`),
                Wk: cloneMatrix(head.Wk, `head ${index} Wk`),
                Wv: cloneMatrix(head.Wv, `head ${index} Wv`)
            }))
        },

        feedForward: {
            W1: cloneMatrix(block.feedForward.W1, "feed-forward W1"),
            W2: cloneMatrix(block.feedForward.W2, "feed-forward W2"),
            b1: cloneVector(block.feedForward.b1, "feed-forward b1"),
            b2: cloneVector(block.feedForward.b2, "feed-forward b2")
        },

        norm1: captureNormalization(block.norm1),
        norm2: captureNormalization(block.norm2)
    };
}

function restoreTransformerBlock(block, saved, index) {
    if (!saved || !saved.attention || !saved.feedForward) {
        throw new Error(`Invalid Transformer layer ${index}`);
    }

    const attention = block.attention;

    restoreMatrix(
        attention.outputWeights,
        saved.attention.outputWeights,
        `layer ${index} attention output weights`
    );

    if (
        !Array.isArray(saved.attention.heads) ||
        saved.attention.heads.length !== attention.heads.length
    ) {
        throw new Error(`Attention head count mismatch in layer ${index}`);
    }

    for (let h = 0; h < attention.heads.length; h++) {
        const head = attention.heads[h];
        const savedHead = saved.attention.heads[h];

        if (!savedHead) {
            throw new Error(`Missing attention head ${h} in layer ${index}`);
        }

        restoreMatrix(head.Wq, savedHead.Wq, `layer ${index} head ${h} Wq`);
        restoreMatrix(head.Wk, savedHead.Wk, `layer ${index} head ${h} Wk`);
        restoreMatrix(head.Wv, savedHead.Wv, `layer ${index} head ${h} Wv`);
    }

    const ff = block.feedForward;
    const savedFF = saved.feedForward;

    restoreMatrix(ff.W1, savedFF.W1, `layer ${index} W1`);
    restoreMatrix(ff.W2, savedFF.W2, `layer ${index} W2`);
    restoreVector(ff.b1, savedFF.b1, `layer ${index} b1`);
    restoreVector(ff.b2, savedFF.b2, `layer ${index} b2`);

    restoreNormalization(block.norm1, saved.norm1, `layer ${index} norm1`);
    restoreNormalization(block.norm2, saved.norm2, `layer ${index} norm2`);
}

export class ModelCheckpoint {
    static create(engine) {
        if (!engine || !engine.ready) {
            throw new Error("Cannot save an uninitialized language engine");
        }

        const vocab = engine.tokenizer.vocab;

        if (
            !Array.isArray(vocab) ||
            vocab.length < 4 ||
            vocab[0] !== "<PAD>" ||
            vocab[1] !== "<UNK>" ||
            vocab[2] !== "<BOS>" ||
            vocab[3] !== "<EOS>" ||
            new Set(vocab).size !== vocab.length
        ) {
            throw new Error("Invalid tokenizer vocabulary");
        }

        return {
            format: FORMAT,
            version: VERSION,
            architecture: {
                embeddingSize: engine.embeddingSize,
                numberOfHeads: engine.numberOfHeads,
                hiddenSize: engine.hiddenSize,
                numberOfLayers: engine.numberOfLayers,
                maxLength: engine.maxLength
            },
            tokenizer: {
                vocabulary: [...vocab]
            },
            parameters: {
                embeddings: cloneMatrix(
                    engine.embeddings.weights,
                    "token embeddings"
                ),

                transformer: engine.transformer.layers.map(
                    captureTransformerBlock
                ),

                languageHead: {
                    weights: cloneMatrix(
                        engine.languageHead.weights,
                        "language head weights"
                    ),
                    bias: cloneVector(
                        engine.languageHead.bias,
                        "language head bias"
                    )
                }
            }
        };
    }

    static restore(checkpoint) {
        if (
            !checkpoint ||
            checkpoint.format !== FORMAT ||
            checkpoint.version !== VERSION
        ) {
            throw new Error("Unsupported or invalid checkpoint format");
        }

        const architecture = checkpoint.architecture;
        const vocabulary = checkpoint.tokenizer?.vocabulary;
        const parameters = checkpoint.parameters;

        if (
            !architecture ||
            !Array.isArray(vocabulary) ||
            vocabulary.length < 4 ||
            vocabulary[0] !== "<PAD>" ||
            vocabulary[1] !== "<UNK>" ||
            vocabulary[2] !== "<BOS>" ||
            vocabulary[3] !== "<EOS>" ||
            vocabulary.some(token =>
                typeof token !== "string" || token.length === 0
            ) ||
            new Set(vocabulary).size !== vocabulary.length ||
            !parameters
        ) {
            throw new Error("Checkpoint is missing required model data");
        }

        if (
            !Array.isArray(parameters.transformer) ||
            parameters.transformer.length !== architecture.numberOfLayers ||
            !parameters.languageHead
        ) {
            throw new Error("Checkpoint architecture does not match its parameters");
        }

        const engine = new ScratchLanguageEngine(architecture);

        // Initialize all model components using the exact saved vocabulary.
        engine.initializeWithVocabulary(vocabulary);

        if (
            engine.tokenizer.vocab.length !== vocabulary.length ||
            engine.tokenizer.vocab.some(
                (token, index) => token !== vocabulary[index]
            )
        ) {
            throw new Error("Could not restore the original tokenizer vocabulary");
        }

        restoreMatrix(
            engine.embeddings.weights,
            parameters.embeddings,
            "token embeddings"
        );

        for (let i = 0; i < engine.transformer.layers.length; i++) {
            restoreTransformerBlock(
                engine.transformer.layers[i],
                parameters.transformer[i],
                i
            );
        }

        restoreMatrix(
            engine.languageHead.weights,
            parameters.languageHead.weights,
            "language head weights"
        );

        restoreVector(
            engine.languageHead.bias,
            parameters.languageHead.bias,
            "language head bias"
        );

        return engine;
    }

    static async save(engine, filePath) {
        if (typeof filePath !== "string" || !filePath.trim()) {
            throw new Error("A checkpoint file path is required");
        }

        const checkpoint = ModelCheckpoint.create(engine);
        const temporaryPath = `${filePath}.tmp`;

        try {
            await writeFile(
                temporaryPath,
                JSON.stringify(checkpoint),
                "utf8"
            );

            await rename(temporaryPath, filePath);
        } catch (error) {
            throw new Error(`Could not save checkpoint: ${error.message}`);
        }

        return {
            success: true,
            filePath,
            vocabularySize: engine.tokenizer.vocab.length,
            layers: engine.numberOfLayers
        };
    }

    static async load(filePath) {
        if (typeof filePath !== "string" || !filePath.trim()) {
            throw new Error("A checkpoint file path is required");
        }

        try {
            const content = await readFile(filePath, "utf8");
            const checkpoint = JSON.parse(content);

            return ModelCheckpoint.restore(checkpoint);
        } catch (error) {
            throw new Error(`Could not load checkpoint: ${error.message}`);
        }
    }
}
