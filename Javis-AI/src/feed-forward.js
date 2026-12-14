export class FeedForward {
    constructor(embeddingSize, hiddenSize) {
        this.embeddingSize = embeddingSize;
        this.hiddenSize = hiddenSize;

        this.W1 = this.createWeights(embeddingSize, hiddenSize);
        this.W2 = this.createWeights(hiddenSize, embeddingSize);

        this.b1 = Array(hiddenSize).fill(0);
        this.b2 = Array(embeddingSize).fill(0);
    }

    createWeights(inputSize, outputSize) {
        const scale = Math.sqrt(6 / (inputSize + outputSize));

        return Array.from(
            { length: inputSize },
            () => Array.from(
                { length: outputSize },
                () => (Math.random() * 2 - 1) * scale
            )
        );
    }

    relu(value) {
        return Math.max(0, value);
    }

    forward(inputs) {
        if (!Array.isArray(inputs) || inputs.length === 0) {
            throw new Error("Inputs must not be empty");
        }

        for (const vector of inputs) {
            if (
                !Array.isArray(vector) ||
                vector.length !== this.embeddingSize ||
                vector.some(value => !Number.isFinite(value))
            ) {
                throw new Error("Invalid input dimensions or values");
            }
        }

        const preActivations = inputs.map(vector =>
            this.W1[0].map((_, j) => {
                let sum = this.b1[j];

                for (let i = 0; i < vector.length; i++) {
                    sum += vector[i] * this.W1[i][j];
                }

                return sum;
            })
        );

        const hidden = preActivations.map(vector =>
            vector.map(value => this.relu(value))
        );

        const output = hidden.map(vector =>
            this.W2[0].map((_, j) => {
                let sum = this.b2[j];

                for (let i = 0; i < vector.length; i++) {
                    sum += vector[i] * this.W2[i][j];
                }

                return sum;
            })
        );

        return {
            preActivations,
            hidden,
            output
        };
    }

    backward(inputs, outputGradients) {
        if (
            !Array.isArray(inputs) ||
            !Array.isArray(outputGradients) ||
            inputs.length === 0 ||
            inputs.length !== outputGradients.length
        ) {
            throw new Error("Invalid backward inputs");
        }

        const forwardResult = this.forward(inputs);

        const dW1 = Array.from(
            { length: this.embeddingSize },
            () => Array(this.hiddenSize).fill(0)
        );

        const dW2 = Array.from(
            { length: this.hiddenSize },
            () => Array(this.embeddingSize).fill(0)
        );

        const db1 = Array(this.hiddenSize).fill(0);
        const db2 = Array(this.embeddingSize).fill(0);

        const inputGradients = [];

        for (let t = 0; t < inputs.length; t++) {
            const input = inputs[t];
            const hidden = forwardResult.hidden[t];
            const pre = forwardResult.preActivations[t];
            const outputGradient = outputGradients[t];

            if (
                outputGradient.length !== this.embeddingSize ||
                outputGradient.some(value => !Number.isFinite(value))
            ) {
                throw new Error("Invalid output gradient");
            }

            const hiddenGradient = Array(
                this.hiddenSize
            ).fill(0);

            for (let j = 0; j < this.hiddenSize; j++) {
                for (let k = 0; k < this.embeddingSize; k++) {
                    dW2[j][k] += hidden[j] * outputGradient[k];
                    hiddenGradient[j] +=
                        this.W2[j][k] * outputGradient[k];
                }
            }

            for (let k = 0; k < this.embeddingSize; k++) {
                db2[k] += outputGradient[k];
            }

            const preGradient = hiddenGradient.map(
                (value, j) => pre[j] > 0 ? value : 0
            );

            const inputGradient = Array(
                this.embeddingSize
            ).fill(0);

            for (let i = 0; i < this.embeddingSize; i++) {
                for (let j = 0; j < this.hiddenSize; j++) {
                    dW1[i][j] += input[i] * preGradient[j];

                    inputGradient[i] +=
                        this.W1[i][j] * preGradient[j];
                }
            }

            for (let j = 0; j < this.hiddenSize; j++) {
                db1[j] += preGradient[j];
            }

            inputGradients.push(inputGradient);
        }

        return {
            inputGradients,
            dW1,
            dW2,
            db1,
            db2
        };
    }

    train(inputs, outputGradients, learningRate = 0.01) {
        if (
            !Number.isFinite(learningRate) ||
            learningRate <= 0
        ) {
            throw new Error("Invalid learning rate");
        }

        const gradients = this.backward(
            inputs,
            outputGradients
        );

        for (let i = 0; i < this.embeddingSize; i++) {
            for (let j = 0; j < this.hiddenSize; j++) {
                this.W1[i][j] -=
                    learningRate * gradients.dW1[i][j];
            }
        }

        for (let j = 0; j < this.hiddenSize; j++) {
            for (let k = 0; k < this.embeddingSize; k++) {
                this.W2[j][k] -=
                    learningRate * gradients.dW2[j][k];
            }
        }

        for (let j = 0; j < this.hiddenSize; j++) {
            this.b1[j] -= learningRate * gradients.db1[j];
        }

        for (let k = 0; k < this.embeddingSize; k++) {
            this.b2[k] -= learningRate * gradients.db2[k];
        }

        return gradients;
    }
}
