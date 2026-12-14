import { Tokenizer } from "./tokenizer.js";
import { Embeddings } from "./embeddings.js";
import { PositionalEncoding } from "./positional-encoding.js";
import { Transformer } from "./transformer.js";
import { LanguageModelHead } from "./language-model.js";

export class ScratchLanguageEngine {
    constructor(options = {}) {
        this.embeddingSize = options.embeddingSize ?? 16;
        this.numberOfHeads = options.numberOfHeads ?? 4;
        this.hiddenSize = options.hiddenSize ?? 32;
        this.numberOfLayers = options.numberOfLayers ?? 2;
        this.maxLength = options.maxLength ?? 128;

        if (
            !Number.isInteger(this.embeddingSize) ||
            this.embeddingSize <= 0 ||
            !Number.isInteger(this.numberOfHeads) ||
            this.numberOfHeads <= 0 ||
            this.embeddingSize % this.numberOfHeads !== 0 ||
            !Number.isInteger(this.hiddenSize) ||
            this.hiddenSize <= 0 ||
            !Number.isInteger(this.numberOfLayers) ||
            this.numberOfLayers <= 0 ||
            !Number.isInteger(this.maxLength) ||
            this.maxLength < 2
        ) {
            throw new Error("Invalid language engine configuration");
        }

        this.tokenizer = new Tokenizer();
        this.embeddings = null;
        this.positionEncoding = null;
        this.transformer = null;
        this.languageHead = null;

        this.ready = false;
    }

    trainTokenizer(text) {
        if (!String(text).length) {
            throw new Error("Training text is required");
        }

        this.tokenizer.train(String(text));

        return this.initializeComponents();
    }

    initializeWithVocabulary(vocabulary) {
        this.tokenizer.setVocabulary(vocabulary);

        return this.initializeComponents();
    }

    initializeComponents() {
        const vocabSize = this.tokenizer.vocab.length;

        if (
            vocabSize !== this.tokenizer.getVocabularySize() ||
            vocabSize < 4
        ) {
            throw new Error("Invalid tokenizer vocabulary size.");
        }

        const vocabulary = this.tokenizer.getVocabulary();

        if (
            new Set(vocabulary).size !== vocabulary.length ||
            vocabulary.some(token => typeof token !== "string")
        ) {
            throw new Error("Invalid or duplicate vocabulary tokens.");
        }

        this.embeddings = new Embeddings(
            vocabSize,
            this.embeddingSize
        );

        this.positionEncoding = new PositionalEncoding(
            this.maxLength,
            this.embeddingSize
        );

        this.transformer = new Transformer(
            this.embeddingSize,
            this.numberOfHeads,
            this.hiddenSize,
            this.numberOfLayers
        );

        this.languageHead = new LanguageModelHead(
            this.embeddingSize,
            vocabSize
        );

        this.ready = true;

        return {
            success: true,
            vocabularySize: vocabSize,
            embeddingSize: this.embeddingSize,
            layers: this.numberOfLayers
        };
    }

    forward(text) {
        if (!this.ready) {
            throw new Error("Train the tokenizer first");
        }

        const tokenIds = this.tokenizer.encode(text);

        if (!tokenIds.length) {
            throw new Error("Input text cannot be empty");
        }

        if (tokenIds.length > this.maxLength) {
            throw new Error("Input exceeds maximum sequence length");
        }

        const vectors = this.embeddings.encode(tokenIds);

        const positioned = this.positionEncoding.encode(vectors);

        const transformed = this.transformer.forward(positioned);

        const predictions = this.languageHead.forward(
            transformed.output
        );

        return {
            tokenIds,
            transformed: transformed.output,
            attentionHistory: transformed.attentionHistory,

            predictions: predictions.map(item => ({
                logits: item.logits,
                probabilities: item.probabilities,
                predictedId: this.languageHead.predict(
                    item.probabilities
                )
            }))
        };
    }

    predictNext(text) {
        const result = this.forward(text);

        const last = result.predictions[
            result.predictions.length - 1
        ];

        const token = this.tokenizer.vocab[last.predictedId];

        return {
            token,
            tokenId: last.predictedId,
            probabilities: last.probabilities
        };
    }

    sampleNextToken(probabilities, options = {}) {
        const temperature = options.temperature ?? 0.8;
        const topK = options.topK ?? 5;

        if (
            !Number.isFinite(temperature) ||
            temperature <= 0
        ) {
            throw new Error("Temperature must be positive");
        }

        if (!Number.isInteger(topK) || topK < 1) {
            throw new Error("topK must be a positive integer");
        }

        if (
            !Array.isArray(probabilities) ||
            probabilities.length === 0
        ) {
            throw new Error("Valid probabilities are required");
        }

        const candidates = probabilities
            .map((probability, id) => ({
                id,
                probability
            }))
            .filter(item =>
                Number.isFinite(item.probability) &&
                item.probability > 0
            )
            .sort((a, b) =>
                b.probability - a.probability
            )
            .slice(0, topK);

        if (candidates.length === 0) {
            throw new Error("No valid sampling candidates");
        }

        if (options.greedy === true) {
            return candidates[0].id;
        }

        const weights = candidates.map(item =>
            Math.exp(
                Math.log(item.probability) / temperature
            )
        );

        const totalWeight = weights.reduce(
            (sum, weight) => sum + weight,
            0
        );

        let random = Math.random() * totalWeight;

        for (let i = 0; i < candidates.length; i++) {
            random -= weights[i];

            if (random <= 0) {
                return candidates[i].id;
            }
        }

        return candidates[candidates.length - 1].id;
    }

    generate(prompt, maxTokensOrOptions = 30) {
        if (!this.ready) {
            throw new Error("Train or load the model first");
        }

        const options =
            typeof maxTokensOrOptions === "object"
                ? maxTokensOrOptions
                : { maxTokens: maxTokensOrOptions };

        const maxTokens = options.maxTokens ?? 30;
        const temperature = options.temperature ?? 0.8;
        const topK = options.topK ?? 5;

        if (!Number.isInteger(maxTokens) || maxTokens < 1) {
            throw new Error("maxTokens must be a positive integer");
        }
        if (!Number.isFinite(temperature) || temperature <= 0) {
            throw new Error("Temperature must be positive");
        }
        if (!Number.isInteger(topK) || topK < 1) {
            throw new Error("topK must be a positive integer");
        }

        const promptText = String(prompt);
        if (!promptText.trim()) {
            throw new Error("Prompt cannot be empty");
        }

        const promptIds = this.tokenizer.encode(promptText);
        if (!promptIds.length) {
            throw new Error("Prompt must contain at least one token");
        }

        const generatedIds = [];

        for (let i = 0; i < maxTokens; i++) {
            const contextIds = [
                ...promptIds,
                ...generatedIds
            ].slice(-this.maxLength);

            const contextText = this.tokenizer.decode(contextIds);
            const prediction = this.predictNext(contextText);

            const nextTokenId = this.sampleNextToken(
                prediction.probabilities,
                {
                    temperature,
                    topK,
                    greedy: options.greedy
                }
            );

            if (
                !Number.isInteger(nextTokenId) ||
                nextTokenId <= 3 ||
                nextTokenId >= this.tokenizer.vocab.length
            ) {
                break;
            }

            generatedIds.push(nextTokenId);
        }

        if (!generatedIds.length) {
            return promptText;
        }

        const generatedText = this.tokenizer.decode(generatedIds);
        const firstToken = this.tokenizer.getToken(generatedIds[0]);

        const punctuation = ".,!?;:%)}]";
        const openingSymbols = "([{";

        const startsWithPunctuation =
            firstToken.length === 1 &&
            punctuation.includes(firstToken);

        const trimmedPrompt = promptText.trimEnd();
        const endsWithOpeningSymbol =
            trimmedPrompt.length > 0 &&
            openingSymbols.includes(
                trimmedPrompt[trimmedPrompt.length - 1]
            );

        const promptHasTrailingWhitespace =
            trimmedPrompt.length !== promptText.length;

        const separator =
            promptHasTrailingWhitespace ||
            startsWithPunctuation ||
            endsWithOpeningSymbol
                ? ""
                : " ";

        return promptText + separator + generatedText;
    }
}
