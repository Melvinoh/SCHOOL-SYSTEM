import { Matrix } from "./matrix.js";

export class SelfAttention {
    constructor(embeddingSize, headSize) {
        this.embeddingSize = embeddingSize;
        this.headSize = headSize;

        const scale = Math.sqrt(
            6 / (embeddingSize + headSize)
        );

        const createWeights = () =>
            Array.from(
                { length: embeddingSize },
                () => Array.from(
                    { length: headSize },
                    () => (Math.random() * 2 - 1) * scale
                )
            );

        this.Wq = createWeights();
        this.Wk = createWeights();
        this.Wv = createWeights();
    }

    softmax(scores) {
        const max = Math.max(...scores);

        const exponentials = scores.map(value =>
            Math.exp(value - max)
        );

        const total = exponentials.reduce(
            (sum, value) => sum + value,
            0
        );

        return exponentials.map(value => value / total);
    }

    validateInputs(embeddings) {
        if (!Array.isArray(embeddings) || embeddings.length === 0) {
            throw new Error("Embeddings must not be empty");
        }

        for (const vector of embeddings) {
            if (
                !Array.isArray(vector) ||
                vector.length !== this.embeddingSize ||
                vector.some(value => !Number.isFinite(value))
            ) {
                throw new Error("Invalid embedding dimensions or values");
            }
        }
    }

    forward(embeddings) {
        this.validateInputs(embeddings);

        const queries = Matrix.multiply(embeddings, this.Wq);
        const keys = Matrix.multiply(embeddings, this.Wk);
        const values = Matrix.multiply(embeddings, this.Wv);

        const keysTransposed = Matrix.transpose(keys);

        const scores = Matrix.multiply(
            queries,
            keysTransposed
        );

        const scale = Math.sqrt(this.headSize);

        for (let i = 0; i < scores.length; i++) {
            for (let j = 0; j < scores[i].length; j++) {
                scores[i][j] /= scale;

                // Causal masking: no future-token access.
                if (j > i) {
                    scores[i][j] = -Infinity;
                }
            }
        }

        const attentionWeights = scores.map(row =>
            this.softmax(row)
        );

        const output = Matrix.multiply(
            attentionWeights,
            values
        );

        return {
            output,
            attentionWeights,
            queries,
            keys,
            values
        };
    }

    backward(embeddings, outputGradients) {
        this.validateInputs(embeddings);

        if (
            !Array.isArray(outputGradients) ||
            outputGradients.length !== embeddings.length
        ) {
            throw new Error("Invalid output gradients");
        }

        for (const vector of outputGradients) {
            if (
                !Array.isArray(vector) ||
                vector.length !== this.headSize ||
                vector.some(value => !Number.isFinite(value))
            ) {
                throw new Error("Invalid output gradient dimensions");
            }
        }

        const forward = this.forward(embeddings);

        const sequenceLength = embeddings.length;
        const scale = Math.sqrt(this.headSize);

        const dQueries = Array.from(
            { length: sequenceLength },
            () => Array(this.headSize).fill(0)
        );

        const dKeys = Array.from(
            { length: sequenceLength },
            () => Array(this.headSize).fill(0)
        );

        const dValues = Array.from(
            { length: sequenceLength },
            () => Array(this.headSize).fill(0)
        );

        const dWeights = Array.from(
            { length: sequenceLength },
            () => Array(sequenceLength).fill(0)
        );

        // 1. Backpropagate through attention output A * V.
        for (let i = 0; i < sequenceLength; i++) {
            for (let j = 0; j < sequenceLength; j++) {
                const attention = forward.attentionWeights[i][j];

                for (let k = 0; k < this.headSize; k++) {
                    dValues[j][k] +=
                        attention * outputGradients[i][k];

                    dWeights[i][j] +=
                        outputGradients[i][k] *
                        forward.values[j][k];
                }
            }
        }

        // 2. Backpropagate through row-wise softmax.
        const dScores = Array.from(
            { length: sequenceLength },
            () => Array(sequenceLength).fill(0)
        );

        for (let i = 0; i < sequenceLength; i++) {
            let weightedSum = 0;

            for (let j = 0; j < sequenceLength; j++) {
                weightedSum +=
                    dWeights[i][j] *
                    forward.attentionWeights[i][j];
            }

            for (let j = 0; j < sequenceLength; j++) {
                if (j > i) {
                    continue;
                }

                const attention = forward.attentionWeights[i][j];

                dScores[i][j] =
                    attention * (dWeights[i][j] - weightedSum);
            }
        }

        // 3. Backpropagate through Q * K-transpose / scale.
        for (let i = 0; i < sequenceLength; i++) {
            for (let j = 0; j < sequenceLength; j++) {
                const gradient = dScores[i][j] / scale;

                for (let k = 0; k < this.headSize; k++) {
                    dQueries[i][k] +=
                        gradient * forward.keys[j][k];

                    dKeys[j][k] +=
                        gradient * forward.queries[i][k];
                }
            }
        }

        // 4. Calculate projection weight gradients.
        const dWq = Array.from(
            { length: this.embeddingSize },
            () => Array(this.headSize).fill(0)
        );

        const dWk = Array.from(
            { length: this.embeddingSize },
            () => Array(this.headSize).fill(0)
        );

        const dWv = Array.from(
            { length: this.embeddingSize },
            () => Array(this.headSize).fill(0)
        );

        const inputGradients = Array.from(
            { length: sequenceLength },
            () => Array(this.embeddingSize).fill(0)
        );

        for (let t = 0; t < sequenceLength; t++) {
            for (let i = 0; i < this.embeddingSize; i++) {
                for (let j = 0; j < this.headSize; j++) {
                    dWq[i][j] +=
                        embeddings[t][i] * dQueries[t][j];

                    dWk[i][j] +=
                        embeddings[t][i] * dKeys[t][j];

                    dWv[i][j] +=
                        embeddings[t][i] * dValues[t][j];

                    inputGradients[t][i] +=
                        dQueries[t][j] * this.Wq[i][j] +
                        dKeys[t][j] * this.Wk[i][j] +
                        dValues[t][j] * this.Wv[i][j];
                }
            }
        }

        return {
            inputGradients,
            dWq,
            dWk,
            dWv,
            dQueries,
            dKeys,
            dValues
        };
    }

    train(embeddings, outputGradients, learningRate = 0.01) {
        if (
            !Number.isFinite(learningRate) ||
            learningRate <= 0
        ) {
            throw new Error("Invalid learning rate");
        }

        const gradients = this.backward(
            embeddings,
            outputGradients
        );

        for (let i = 0; i < this.embeddingSize; i++) {
            for (let j = 0; j < this.headSize; j++) {
                this.Wq[i][j] -=
                    learningRate * gradients.dWq[i][j];

                this.Wk[i][j] -=
                    learningRate * gradients.dWk[i][j];

                this.Wv[i][j] -=
                    learningRate * gradients.dWv[i][j];
            }
        }

        return gradients;
    }
}
