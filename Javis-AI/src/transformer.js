import { TransformerBlock } from "./transformer-block.js";

export class Transformer {
    constructor(embeddingSize, numberOfHeads, hiddenSize, numberOfLayers) {
        this.embeddingSize = embeddingSize;
        this.numberOfLayers = numberOfLayers;

        this.layers = Array.from(
            { length: numberOfLayers },
            () => new TransformerBlock(
                embeddingSize,
                numberOfHeads,
                hiddenSize
            )
        );
    }

    forward(inputs) {
        let output = inputs;
        const attentionHistory = [];

        for (const layer of this.layers) {
            const result = layer.forward(output);
            output = result.output;
            attentionHistory.push(result.attentionWeights);
        }

        return { output, attentionHistory };
    }

    backward(inputs, outputGradients) {
        if (
            !Array.isArray(inputs) ||
            inputs.length === 0 ||
            !Array.isArray(outputGradients) ||
            inputs.length !== outputGradients.length
        ) {
            throw new Error("Invalid transformer backward inputs");
        }

        const layerInputs = [];
        let current = inputs;

        for (const layer of this.layers) {
            layerInputs.push(current);
            current = layer.forward(current).output;
        }

        let gradient = outputGradients;
        const layerGradients = Array(this.layers.length);

        for (let i = this.layers.length - 1; i >= 0; i--) {
            const result = this.layers[i].backward(
                layerInputs[i],
                gradient
            );

            layerGradients[i] = result;
            gradient = result.inputGradients;
        }

        return {
            inputGradients: gradient,
            layerGradients,
            layerInputs
        };
    }

    train(inputs, outputGradients, learningRate = 0.01) {
        if (!Number.isFinite(learningRate) || learningRate <= 0) {
            throw new Error("Invalid learning rate");
        }

        const gradients = this.backward(inputs, outputGradients);

        for (let i = 0; i < this.layers.length; i++) {
            this.layers[i].applyGradients(
                gradients.layerGradients[i],
                gradients.layerInputs[i],
                learningRate
            );
        }

        return gradients;
    }
}
