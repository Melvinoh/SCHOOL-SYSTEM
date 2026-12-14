
import { Tokenizer } from "./tokenizer.js";
import { Embeddings } from "./embeddings.js";
import { PositionalEncoding } from "./positional-encoding.js";
import { Transformer } from "./transformer.js";
import { LanguageModelHead } from "./language-model.js";

export class ScratchAI {
    constructor(config = {}) {
        this.embeddingSize = config.embeddingSize ?? 16;
        this.numberOfHeads = config.numberOfHeads ?? 4;
        this.hiddenSize = config.hiddenSize ?? 32;
        this.numberOfLayers = config.numberOfLayers ?? 2;
        this.maxLength = config.maxLength ?? 128;

        this.tokenizer = new Tokenizer();
        this.trained = false;
    }

    trainTokenizer(text) {
        this.tokenizer.train(text);

        const vocabSize = this.tokenizer.vocab.length;

        this.embeddings = new Embeddings(
            vocabSize,
            this.embeddingSize
        );

        this.position = new PositionalEncoding(
            this.maxLength,
            this.embeddingSize
        );

        this.transformer = new Transformer(
            this.embeddingSize,
            this.numberOfHeads,
            this.hiddenSize,
            this.numberOfLayers
        );

        this.outputHead = new LanguageModelHead(
            this.embeddingSize,
            vocabSize
        );

        this.trained = true;
    }

    forward(text) {
        if (!this.trained) {
            throw new Error("Train the tokenizer first");
        }

        const tokenIds = this.tokenizer.encode(text);

        if (tokenIds.length === 0) {
            throw new Error("Input text is empty");
        }

        if (tokenIds.length > this.maxLength) {
            throw new Error("Input exceeds maximum length");
        }

        const vectors = this.embeddings.encode(tokenIds);

        const positioned = this.position.encode(vectors);

        const transformed = this.transformer.forward(positioned);

        const predictions = this.outputHead.forward(
            transformed.output
        );

        return {
            tokenIds,
            transformed: transformed.output,
            predictions
        };
    }

    predictNext(text) {
        const result = this.forward(text);

        const lastPrediction =
            result.predictions[result.predictions.length - 1];

        const tokenId = this.outputHead.predict(
            lastPrediction.probabilities
        );

        return {
            tokenId,
            token: this.tokenizer.decode([tokenId]),
            probabilities: lastPrediction.probabilities
        };
    }
}
