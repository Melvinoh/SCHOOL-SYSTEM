export class LanguageModelHead {
    constructor(embeddingSize, vocabSize) {
        this.embeddingSize = embeddingSize;
        this.vocabSize = vocabSize;

        const scale = Math.sqrt(6 / (embeddingSize + vocabSize));

        this.weights = Array.from(
            { length: embeddingSize },
            () => Array.from(
                { length: vocabSize },
                () => (Math.random() * 2 - 1) * scale
            )
        );

        this.bias = Array(vocabSize).fill(0);
    }

    softmax(logits) {
        const max = Math.max(...logits);
        const values = logits.map(x => Math.exp(x - max));
        const total = values.reduce((sum, x) => sum + x, 0);

        return values.map(x => x / total);
    }

    forward(inputs) {
        return inputs.map(vector => {
            if (
                !Array.isArray(vector) ||
                vector.length !== this.embeddingSize ||
                vector.some(value => !Number.isFinite(value))
            ) {
                throw new Error("Embedding dimension mismatch");
            }

            const logits = this.bias.map((bias, j) => {
                let score = bias;

                for (let i = 0; i < this.embeddingSize; i++) {
                    score += vector[i] * this.weights[i][j];
                }

                return score;
            });

            return {
                logits,
                probabilities: this.softmax(logits)
            };
        });
    }

    predict(probabilities) {
        let bestIndex = 0;

        for (let i = 1; i < probabilities.length; i++) {
            if (probabilities[i] > probabilities[bestIndex]) {
                bestIndex = i;
            }
        }

        return bestIndex;
    }

    backward(input, targetId, options = {}) {
        if (
            !Array.isArray(input) ||
            input.length !== this.embeddingSize ||
            input.some(value => !Number.isFinite(value)) ||
            !Number.isInteger(targetId) ||
            targetId < 0 ||
            targetId >= this.vocabSize
        ) {
            throw new Error("Invalid backward input");
        }

        const probabilities = this.forward([input])[0].probabilities;

        const loss = -Math.log(
            Math.max(probabilities[targetId], 1e-12)
        );

        const outputGradients = probabilities.map(
            (probability, id) =>
                probability - (id === targetId ? 1 : 0)
        );

        const inputGradient = Array(this.embeddingSize).fill(0);

        // Calculate this before changing the output weights.
        for (let i = 0; i < this.embeddingSize; i++) {
            let gradient = 0;

            for (let j = 0; j < this.vocabSize; j++) {
                gradient +=
                    this.weights[i][j] * outputGradients[j];
            }

            inputGradient[i] = gradient;
        }

        const result = {
            loss,
            inputGradient,
            biasGradients: outputGradients,
            outputGradients,
            input: [...input]
        };

        // Keep the full gradient matrix available for numerical tests
        // and older callers that explicitly request it.
        if (options.includeWeightGradients !== false) {
            result.weightGradients = Array.from(
                { length: this.embeddingSize },
                (_, i) => outputGradients.map(
                    gradient => input[i] * gradient
                )
            );
        }

        return result;
    }

    applyGradients(gradients, learningRate = 0.01) {
        if (!Number.isFinite(learningRate) || learningRate <= 0) {
            throw new Error("Invalid learning rate");
        }

        if (
            !gradients ||
            !Array.isArray(gradients.biasGradients) ||
            gradients.biasGradients.length !== this.vocabSize
        ) {
            throw new Error("Invalid language model gradients");
        }

        if (gradients.weightGradients) {
            // Compatibility path for existing gradient tests/callers.
            for (let i = 0; i < this.embeddingSize; i++) {
                for (let j = 0; j < this.vocabSize; j++) {
                    this.weights[i][j] -=
                        learningRate *
                        gradients.weightGradients[i][j];
                }
            }
        } else {
            // Memory-efficient path: calculate each weight gradient
            // directly instead of allocating a full gradient matrix.
            if (
                !Array.isArray(gradients.input) ||
                gradients.input.length !== this.embeddingSize ||
                !Array.isArray(gradients.outputGradients) ||
                gradients.outputGradients.length !== this.vocabSize
            ) {
                throw new Error("Missing compact output gradients");
            }

            for (let i = 0; i < this.embeddingSize; i++) {
                const inputValue = gradients.input[i];

                for (let j = 0; j < this.vocabSize; j++) {
                    this.weights[i][j] -=
                        learningRate *
                        inputValue *
                        gradients.outputGradients[j];
                }
            }
        }

        for (let j = 0; j < this.vocabSize; j++) {
            this.bias[j] -=
                learningRate * gradients.biasGradients[j];
        }
    }

    train(input, targetId, learningRate = 0.01) {
        const gradients = this.backward(input, targetId);

        this.applyGradients(gradients, learningRate);

        return gradients.loss;
    }
}
