import { MultiHeadAttention } from "./multi-head-attention.js";
import { FeedForward } from "./feed-forward.js";
import {
    LayerNormalization,
    residualAdd
} from "./layer-normalization.js";

export class TransformerBlock {
    constructor(embeddingSize, numberOfHeads, hiddenSize) {
        this.attention = new MultiHeadAttention(
            embeddingSize,
            numberOfHeads
        );

        this.feedForward = new FeedForward(
            embeddingSize,
            hiddenSize
        );

        this.norm1 = new LayerNormalization(embeddingSize);
        this.norm2 = new LayerNormalization(embeddingSize);
    }

    forward(inputs) {
        const attention = this.attention.forward(inputs);
        const firstResidual = residualAdd(inputs, attention.output);
        const normalized1 = this.norm1.forward(firstResidual);
        const feedForward = this.feedForward.forward(normalized1);
        const secondResidual = residualAdd(normalized1, feedForward.output);
        const output = this.norm2.forward(secondResidual);

        return {
            output,
            attentionWeights: attention.attentionWeights
        };
    }

    backward(inputs, outputGradients) {
        if (
            !Array.isArray(inputs) ||
            !Array.isArray(outputGradients) ||
            inputs.length === 0 ||
            inputs.length !== outputGradients.length
        ) {
            throw new Error("Invalid transformer backward inputs");
        }

        const attention = this.attention.forward(inputs);
        const firstResidual = residualAdd(inputs, attention.output);
        const normalized1 = this.norm1.forward(firstResidual);
        const feedForward = this.feedForward.forward(normalized1);
        const secondResidual = residualAdd(normalized1, feedForward.output);

        const norm2Gradients = this.norm2.backward(
            secondResidual,
            outputGradients
        );

        const dSecondResidual = norm2Gradients.inputGradients;

        const feedForwardGradients = this.feedForward.backward(
            normalized1,
            dSecondResidual
        );

        const dNormalized1 = dSecondResidual.map(
            (gradient, index) =>
                gradient.map(
                    (value, j) =>
                        value + feedForwardGradients.inputGradients[index][j]
                )
        );

        const norm1Gradients = this.norm1.backward(
            firstResidual,
            dNormalized1
        );

        const dFirstResidual = norm1Gradients.inputGradients;

        const attentionGradients = this.attention.backward(
            inputs,
            dFirstResidual
        );

        const inputGradients = dFirstResidual.map(
            (gradient, index) =>
                gradient.map(
                    (value, j) =>
                        value + attentionGradients.inputGradients[index][j]
                )
        );

        return {
            inputGradients,
            attentionOutputGradients: dFirstResidual,
            attentionGradients,
            feedForwardGradients,
            norm1Gradients,
            norm2Gradients
        };
    }

    applyGradients(gradients, inputs, learningRate = 0.01) {
        if (!Number.isFinite(learningRate) || learningRate <= 0) {
            throw new Error("Invalid learning rate");
        }

        const ff = this.feedForward;
        const ffGrad = gradients.feedForwardGradients;

        for (let i = 0; i < ff.embeddingSize; i++) {
            for (let j = 0; j < ff.hiddenSize; j++) {
                ff.W1[i][j] -= learningRate * ffGrad.dW1[i][j];
            }
        }

        for (let i = 0; i < ff.hiddenSize; i++) {
            for (let j = 0; j < ff.embeddingSize; j++) {
                ff.W2[i][j] -= learningRate * ffGrad.dW2[i][j];
            }
        }

        for (let i = 0; i < ff.hiddenSize; i++) {
            ff.b1[i] -= learningRate * ffGrad.db1[i];
        }

        for (let i = 0; i < ff.embeddingSize; i++) {
            ff.b2[i] -= learningRate * ffGrad.db2[i];
        }

        for (let i = 0; i < this.norm1.size; i++) {
            this.norm1.gamma[i] -=
                learningRate * gradients.norm1Gradients.dGamma[i];

            this.norm1.beta[i] -=
                learningRate * gradients.norm1Gradients.dBeta[i];

            this.norm2.gamma[i] -=
                learningRate * gradients.norm2Gradients.dGamma[i];

            this.norm2.beta[i] -=
                learningRate * gradients.norm2Gradients.dBeta[i];
        }

        // Recalculate attention gradients using unchanged attention weights,
        // then update the output projection and individual heads.
        this.attention.train(
            inputs,
            gradients.attentionOutputGradients,
            learningRate
        );
    }

    train(inputs, outputGradients, learningRate = 0.01) {
        const gradients = this.backward(inputs, outputGradients);
        this.applyGradients(gradients, inputs, learningRate);
        return gradients;
    }
}
