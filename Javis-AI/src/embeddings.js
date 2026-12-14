export class Embeddings {
    constructor(vocabSize, embeddingSize) {
        this.vocabSize = vocabSize;
        this.embeddingSize = embeddingSize;

        this.weights = Array.from(
            { length: vocabSize },
            () => Array.from(
                { length: embeddingSize },
                () => (Math.random() * 2 - 1) * 0.1
            )
        );
    }

    get(tokenId) {
        if (
            !Number.isInteger(tokenId) ||
            tokenId < 0 ||
            tokenId >= this.vocabSize
        ) {
            throw new Error("Invalid token ID");
        }

        return [...this.weights[tokenId]];
    }

    encode(tokenIds) {
        return tokenIds.map(id => this.get(id));
    }

    update(tokenId, gradient, learningRate) {
        if (
            !Number.isInteger(tokenId) ||
            tokenId < 0 ||
            tokenId >= this.vocabSize ||
            !Array.isArray(gradient) ||
            gradient.length !== this.embeddingSize ||
            gradient.some(value => !Number.isFinite(value)) ||
            !Number.isFinite(learningRate) ||
            learningRate <= 0
        ) {
            throw new Error("Invalid embedding update");
        }

        for (let i = 0; i < this.embeddingSize; i++) {
            this.weights[tokenId][i] -=
                learningRate * gradient[i];
        }
    }
}
