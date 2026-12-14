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

    backward(input, targetId) {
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

        const weightGradients = Array.from(
            { length: this.embeddingSize },
            () => Array(this.vocabSize).fill(0)
        );

        for (let i = 0; i < this.embeddingSize; i++) {
            for (let j = 0; j < this.vocabSize; j++) {
                weightGradients[i][j] =
                    input[i] * outputGradients[j];

                inputGradient[i] +=
                    this.weights[i][j] * outputGradients[j];
            }
        }

        return {
            loss,
            inputGradient,
            weightGradients,
            biasGradients: [...outputGradients]
        };
    }

    applyGradients(gradients, learningRate = 0.01) {
        if (!Number.isFinite(learningRate) || learningRate <= 0) {
            throw new Error("Invalid learning rate");
        }

        for (let i = 0; i < this.embeddingSize; i++) {
            for (let j = 0; j < this.vocabSize; j++) {
                this.weights[i][j] -=
                    learningRate * gradients.weightGradients[i][j];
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
