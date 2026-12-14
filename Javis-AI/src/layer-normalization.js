export class LayerNormalization {
    constructor(size, epsilon = 1e-5) {
        if (
            !Number.isInteger(size) ||
            size < 1 ||
            !Number.isFinite(epsilon) ||
            epsilon <= 0
        ) {
            throw new Error("Invalid layer normalization configuration");
        }

        this.size = size;
        this.epsilon = epsilon;

        this.gamma = Array(size).fill(1);
        this.beta = Array(size).fill(0);
    }

    forward(inputs) {
        if (!Array.isArray(inputs) || inputs.length === 0) {
            throw new Error("Inputs must not be empty");
        }

        return inputs.map(vector => {
            if (
                !Array.isArray(vector) ||
                vector.length !== this.size ||
                vector.some(value => !Number.isFinite(value))
            ) {
                throw new Error("Dimension mismatch");
            }

            const mean = vector.reduce(
                (sum, x) => sum + x, 0
            ) / this.size;

            const variance = vector.reduce(
                (sum, x) => sum + (x - mean) ** 2, 0
            ) / this.size;

            const inverseStd = 1 / Math.sqrt(
                variance + this.epsilon
            );

            return vector.map((x, i) => {
                const normalized = (x - mean) * inverseStd;

                return normalized * this.gamma[i] +
                    this.beta[i];
            });
        });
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

        const dGamma = Array(this.size).fill(0);
        const dBeta = Array(this.size).fill(0);
        const inputGradients = [];

        for (let t = 0; t < inputs.length; t++) {
            const vector = inputs[t];
            const gradient = outputGradients[t];

            if (
                !Array.isArray(vector) ||
                !Array.isArray(gradient) ||
                vector.length !== this.size ||
                gradient.length !== this.size ||
                vector.some(x => !Number.isFinite(x)) ||
                gradient.some(x => !Number.isFinite(x))
            ) {
                throw new Error("Invalid normalization dimensions or values");
            }

            const mean = vector.reduce(
                (sum, x) => sum + x, 0
            ) / this.size;

            const variance = vector.reduce(
                (sum, x) => sum + (x - mean) ** 2, 0
            ) / this.size;

            const inverseStd = 1 / Math.sqrt(
                variance + this.epsilon
            );

            const normalized = vector.map(
                x => (x - mean) * inverseStd
            );

            const scaledGradient = gradient.map(
                (value, i) => value * this.gamma[i]
            );

            for (let i = 0; i < this.size; i++) {
                dGamma[i] += gradient[i] * normalized[i];
                dBeta[i] += gradient[i];
            }

            const sumGradient = scaledGradient.reduce(
                (sum, x) => sum + x, 0
            );

            const sumNormalizedGradient = scaledGradient.reduce(
                (sum, x, i) => sum + x * normalized[i], 0
            );

            const inputGradient = scaledGradient.map(
                (value, i) =>
                    (inverseStd / this.size) *
                    (
                        this.size * value -
                        sumGradient -
                        normalized[i] * sumNormalizedGradient
                    )
            );

            inputGradients.push(inputGradient);
        }

        return {
            inputGradients,
            dGamma,
            dBeta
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

        for (let i = 0; i < this.size; i++) {
            this.gamma[i] -= learningRate * gradients.dGamma[i];
            this.beta[i] -= learningRate * gradients.dBeta[i];
        }

        return gradients;
    }
}

export function residualAdd(original, update) {
    if (
        !Array.isArray(original) ||
        !Array.isArray(update) ||
        original.length !== update.length ||
        original.some((row, i) =>
            !Array.isArray(row) ||
            !Array.isArray(update[i]) ||
            row.length !== update[i].length
        )
    ) {
        throw new Error("Residual dimensions do not match");
    }

    return original.map((row, i) =>
        row.map((value, j) => value + update[i][j])
    );
}
