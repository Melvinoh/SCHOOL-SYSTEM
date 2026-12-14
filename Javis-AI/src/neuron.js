
export class Neuron {
    constructor(inputCount) {
        this.weights = Array.from(
            { length: inputCount },
            () => Math.random() * 2 - 1
        );

        this.bias = 0;
    }

    activate(value) {
        return Math.max(0, value);
    }

    forward(inputs) {
        if (inputs.length !== this.weights.length) {
            throw new Error("Input size mismatch");
        }

        let sum = this.bias;

        for (let i = 0; i < inputs.length; i++) {
            sum += inputs[i] * this.weights[i];
        }

        return this.activate(sum);
    }
}
