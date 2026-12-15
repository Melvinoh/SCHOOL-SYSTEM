export class TextGenerator {
    constructor(model) {
        if (
            !model ||
            typeof model.predictNext !== "function" ||
            !model.tokenizer ||
            typeof model.tokenizer.encode !== "function" ||
            typeof model.tokenizer.decode !== "function"
        ) {
            throw new Error("A valid language model with a tokenizer is required");
        }

        this.model = model;
    }

    sampleToken(probabilities, options = {}) {
        const temperature = options.temperature ?? 0.8;
        const topK = options.topK ?? 5;
        const repetitionPenalty = options.repetitionPenalty ?? 1.15;

        if (!Number.isFinite(temperature) || temperature <= 0) {
            throw new Error("Temperature must be positive");
        }

        if (!Number.isInteger(topK) || topK < 1) {
            throw new Error("topK must be a positive integer");
        }

        if (!Number.isFinite(repetitionPenalty) || repetitionPenalty < 1) {
            throw new Error("repetitionPenalty must be at least 1");
        }

        if (!Array.isArray(probabilities) || !probabilities.length) {
            throw new Error("Invalid probability distribution");
        }

        const recentCounts = new Map();

        for (const tokenId of options.recentTokenIds ?? []) {
            recentCounts.set(
                tokenId,
                (recentCounts.get(tokenId) ?? 0) + 1
            );
        }

        const candidates = probabilities
            .map((probability, tokenId) => {
                const repeatCount = recentCounts.get(tokenId) ?? 0;

                return {
                    tokenId,
                    probability:
                        probability /
                        Math.pow(repetitionPenalty, repeatCount)
                };
            })
            .filter(item =>
                Number.isFinite(item.probability) &&
                item.probability > 0 &&
                ![0, 1, 2].includes(item.tokenId)
            )
            .sort((a, b) => b.probability - a.probability)
            .slice(0, topK);

        if (!candidates.length) {
            throw new Error("No valid token probabilities");
        }

        if (options.greedy === true) {
            return candidates[0].tokenId;
        }

        const weights = candidates.map(item =>
            Math.pow(item.probability, 1 / temperature)
        );

        const total = weights.reduce((sum, weight) => sum + weight, 0);

        if (!Number.isFinite(total) || total <= 0) {
            return candidates[0].tokenId;
        }

        let random = Math.random() * total;

        for (let i = 0; i < candidates.length; i++) {
            random -= weights[i];

            if (random <= 0) {
                return candidates[i].tokenId;
            }
        }

        return candidates[candidates.length - 1].tokenId;
    }

    generate(prompt, maxTokens = 50, options = {}) {
        const originalPrompt = String(prompt ?? "");
        const continuation = this.generateContinuation(
            originalPrompt,
            maxTokens,
            options
        );

        if (!continuation) {
            return originalPrompt;
        }

        const needsSpace =
            !/\s$/.test(originalPrompt) &&
            !/^[.,!?;:%)}\]]/.test(continuation) &&
            !/[([{\/]$/.test(originalPrompt);

        return originalPrompt + (needsSpace ? " " : "") + continuation;
    }

    generateContinuation(prompt, maxTokens = 50, options = {}) {
        if (typeof maxTokens === "object" && maxTokens !== null) {
            options = maxTokens;
            maxTokens = options.maxTokens ?? 50;
        }

        if (!Number.isInteger(maxTokens) || maxTokens < 0) {
            throw new Error("maxTokens must be a non-negative integer");
        }

        const temperature = options.temperature ?? 0.8;
        const topK = options.topK ?? 5;

        if (!Number.isFinite(temperature) || temperature <= 0) {
            throw new Error("Temperature must be positive");
        }

        if (!Number.isInteger(topK) || topK < 1) {
            throw new Error("topK must be a positive integer");
        }

        const originalPrompt = String(prompt ?? "");

        if (!originalPrompt.trim()) {
            throw new Error("Prompt cannot be empty");
        }

        const tokenizer = this.model.tokenizer;
        const contextIds = tokenizer.encode(originalPrompt);

        if (!contextIds.length) {
            throw new Error("Prompt did not produce any tokens");
        }

        const generatedIds = [];
        const recentTokenIds = [];
        const maxLength = this.model.maxLength ?? 128;
        const repetitionWindow = options.repetitionWindow ?? 12;

        for (let i = 0; i < maxTokens; i++) {
            const currentContext = contextIds.slice(-maxLength);
            const contextText = tokenizer.decode(currentContext);
            const prediction = this.model.predictNext(contextText);

            if (
                !prediction ||
                !Array.isArray(prediction.probabilities)
            ) {
                throw new Error("Model returned invalid predictions");
            }

            const tokenId = this.sampleToken(
                prediction.probabilities,
                {
                    temperature,
                    topK,
                    greedy: options.greedy,
                    repetitionPenalty: options.repetitionPenalty,
                    recentTokenIds: recentTokenIds.slice(-repetitionWindow)
                }
            );

            // Stop at the tokenizer's end-of-sequence token.
            if (tokenId === 3) {
                break;
            }

            const token = tokenizer.getToken
                ? tokenizer.getToken(tokenId)
                : tokenizer.vocab[tokenId];

            if (!token || token === "<UNK>") {
                break;
            }

            generatedIds.push(tokenId);
            contextIds.push(tokenId);
            recentTokenIds.push(tokenId);
        }

        if (!generatedIds.length) {
            return "";
        }

        // Return only newly generated text.
        return tokenizer.decode(generatedIds);
    }
}
