
export class TrainableNeuron {

    constructor(inputCount) {
        // Randomly initialize weights
        this.weights = Array.from(
            { length: inputCount },
            () => Math.random() * 2 - 1
        );

        this.bias = 0;
    }

    // Forward propagation
    forward(inputs) {
        let output = this.bias;

        for (let i = 0; i < inputs.length; i++) {
            output += inputs[i] * this.weights[i];
        }

        return output;
    }

    // Calculate mean squared error
    calculateLoss(prediction, target) {
        return 0.5 * Math.pow(
            prediction - target,
            2
        );
    }

    // Backpropagation and gradient descent
    train(inputs, target, learningRate) {

        // 1. Forward propagation
        const prediction = this.forward(inputs);

        // 2. Calculate error
        const error = prediction - target;

        // 3. Calculate gradients and update weights
        for (let i = 0; i < this.weights.length; i++) {

            const gradient = error * inputs[i];

            this.weights[i] -=
                learningRate * gradient;
        }

        // 4. Update bias
        this.bias -= learningRate * error;

        // Return loss before this update
        return this.calculateLoss(prediction, target);
    }
}
