export class TextGenerator {
    constructor(model) {
        if (
            !model ||
            typeof model.predictNext !== "function"
        ) {
            throw new Error("A valid language model is required");
        }

        this.model = model;
    }

    sampleToken(probabilities, options = {}) {
        const temperature = options.temperature ?? 0.8;
        const topK = options.topK ?? 5;

        if (
            !Number.isFinite(temperature) ||
            temperature <= 0
        ) {
            throw new Error("Temperature must be positive");
        }

        if (
            !Number.isInteger(topK) ||
            topK < 1
        ) {
            throw new Error("topK must be a positive integer");
        }

        if (!Array.isArray(probabilities)) {
            throw new Error("Invalid probability distribution");
        }

        const candidates = probabilities
            .map((probability, tokenId) => ({
                tokenId,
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
            throw new Error("No valid token probabilities");
        }

        const weights = candidates.map(item =>
            Math.exp(
                Math.log(item.probability) / temperature
            )
        );

        const total = weights.reduce(
            (sum, weight) => sum + weight,
            0
        );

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
        if (typeof maxTokens === "object" && maxTokens !== null) {
            options = maxTokens;
            maxTokens = options.maxTokens ?? 50;
        }

        if (
            !Number.isInteger(maxTokens) ||
            maxTokens < 0
        ) {
            throw new Error("maxTokens must be a non-negative integer");
        }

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

        let text = String(prompt ?? "");

        if (!text.trim()) {
            throw new Error("Prompt cannot be empty");
        }

        for (let i = 0; i < maxTokens; i++) {
            const input = [...text].slice(
                -this.model.maxLength
            ).join("");

            const prediction = this.model.predictNext(input);

            if (
                !prediction ||
                !Array.isArray(prediction.probabilities)
            ) {
                throw new Error("Model returned invalid predictions");
            }

            const tokenId = this.sampleToken(
                prediction.probabilities,
                { temperature, topK }
            );

            const token = this.model.tokenizer.decode([tokenId]);

            if (!token || token === "<UNK>") {
                break;
            }

            text += token;
        }

        return text;
    }
}
