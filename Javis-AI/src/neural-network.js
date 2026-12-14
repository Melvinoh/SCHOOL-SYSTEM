
export class NeuralNetwork {

    constructor(inputSize, hiddenSize, outputSize) {

        this.inputSize = inputSize;
        this.hiddenSize = hiddenSize;
        this.outputSize = outputSize;

        // Initialize weights randomly
        this.weightsInputHidden = Array.from(
            { length: hiddenSize },
            () => Array.from(
                { length: inputSize },
                () => (Math.random() * 2 - 1) * 0.5
            )
        );

        this.weightsHiddenOutput = Array.from(
            { length: outputSize },
            () => Array.from(
                { length: hiddenSize },
                () => (Math.random() * 2 - 1) * 0.5
            )
        );

        this.biasHidden = Array(hiddenSize).fill(0);
        this.biasOutput = Array(outputSize).fill(0);
    }

    // Sigmoid activation
    sigmoid(x) {
        return 1 / (1 + Math.exp(-x));
    }

    // Derivative of sigmoid
    sigmoidDerivative(output) {
        return output * (1 - output);
    }

    // Forward propagation
    forward(inputs) {

        if (inputs.length !== this.inputSize) {
            throw new Error("Input size mismatch");
        }

        // Input to hidden layer
        const hidden = this.weightsInputHidden.map(
            (weights, i) => {
                let sum = this.biasHidden[i];

                for (let j = 0; j < inputs.length; j++) {
                    sum += weights[j] * inputs[j];
                }

                return this.sigmoid(sum);
            }
        );

        // Hidden to output layer
        const output = this.weightsHiddenOutput.map(
            (weights, i) => {
                let sum = this.biasOutput[i];

                for (let j = 0; j < hidden.length; j++) {
                    sum += weights[j] * hidden[j];
                }

                return this.sigmoid(sum);
            }
        );

        return {
            hidden,
            output
        };
    }

    // Train using backpropagation
    train(inputs, targets, learningRate) {

        // Forward pass
        const result = this.forward(inputs);

        const hidden = result.hidden;
        const output = result.output;

        // Calculate output layer errors
        const outputDeltas = output.map(
            (prediction, i) =>
                (prediction - targets[i]) *
                this.sigmoidDerivative(prediction)
        );

        // Calculate hidden layer errors
        const hiddenDeltas = hidden.map(
            (activation, j) => {

                let error = 0;

                for (let i = 0; i < this.outputSize; i++) {
                    error +=
                        this.weightsHiddenOutput[i][j] *
                        outputDeltas[i];
                }

                return error *
                    this.sigmoidDerivative(activation);
            }
        );

        // Update hidden-to-output weights
        for (let i = 0; i < this.outputSize; i++) {

            for (let j = 0; j < this.hiddenSize; j++) {

                this.weightsHiddenOutput[i][j] -=
                    learningRate *
                    outputDeltas[i] *
                    hidden[j];
            }

            this.biasOutput[i] -=
                learningRate * outputDeltas[i];
        }

        // Update input-to-hidden weights
        for (let i = 0; i < this.hiddenSize; i++) {

            for (let j = 0; j < this.inputSize; j++) {

                this.weightsInputHidden[i][j] -=
                    learningRate *
                    hiddenDeltas[i] *
                    inputs[j];
            }

            this.biasHidden[i] -=
                learningRate * hiddenDeltas[i];
        }

        // Calculate loss before the update
        let loss = 0;

        for (let i = 0; i < this.outputSize; i++) {
            loss += 0.5 *
                Math.pow(output[i] - targets[i], 2);
        }

        return loss;
    }
}
