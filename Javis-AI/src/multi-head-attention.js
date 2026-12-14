import { Matrix } from "./matrix.js";
import { SelfAttention } from "./self-attention.js";

export class MultiHeadAttention {
    constructor(embeddingSize, numberOfHeads) {
        if (
            !Number.isInteger(numberOfHeads) ||
            numberOfHeads < 1 ||
            !Number.isInteger(embeddingSize) ||
            embeddingSize < 1 ||
            embeddingSize % numberOfHeads !== 0
        ) {
            throw new Error(
                "Embedding size must be divisible by number of heads"
            );
        }

        this.embeddingSize = embeddingSize;
        this.numberOfHeads = numberOfHeads;
        this.headSize = embeddingSize / numberOfHeads;

        this.heads = Array.from(
            { length: numberOfHeads },
            () => new SelfAttention(
                embeddingSize,
                this.headSize
            )
        );

        const combinedSize = numberOfHeads * this.headSize;

        const scale = Math.sqrt(
            6 / (combinedSize + embeddingSize)
        );

        this.outputWeights = Array.from(
            { length: combinedSize },
            () => Array.from(
                { length: embeddingSize },
                () => (Math.random() * 2 - 1) * scale
            )
        );
    }

    forward(embeddings) {
        if (!Array.isArray(embeddings) || embeddings.length === 0) {
            throw new Error("Embeddings must not be empty");
        }

        const headResults = this.heads.map(head =>
            head.forward(embeddings)
        );

        const combined = embeddings.map((_, tokenIndex) =>
            headResults.flatMap(result =>
                result.output[tokenIndex]
            )
        );

        const output = Matrix.multiply(
            combined,
            this.outputWeights
        );

        return {
            output,
            combined,
            attentionWeights: headResults.map(
                result => result.attentionWeights
            )
        };
    }

    backward(embeddings, outputGradients) {
        if (
            !Array.isArray(embeddings) ||
            !Array.isArray(outputGradients) ||
            embeddings.length === 0 ||
            embeddings.length !== outputGradients.length
        ) {
            throw new Error("Invalid multi-head backward inputs");
        }

        for (const gradient of outputGradients) {
            if (
                !Array.isArray(gradient) ||
                gradient.length !== this.embeddingSize ||
                gradient.some(value => !Number.isFinite(value))
            ) {
                throw new Error("Invalid output gradient");
            }
        }

        const forward = this.forward(embeddings);
        const sequenceLength = embeddings.length;
        const combinedSize = this.numberOfHeads * this.headSize;

        const dOutputWeights = Array.from(
            { length: combinedSize },
            () => Array(this.embeddingSize).fill(0)
        );

        const dCombined = Array.from(
            { length: sequenceLength },
            () => Array(combinedSize).fill(0)
        );

        // Backpropagate through the output projection.
        for (let t = 0; t < sequenceLength; t++) {
            for (let i = 0; i < combinedSize; i++) {
                for (let j = 0; j < this.embeddingSize; j++) {
                    dOutputWeights[i][j] +=
                        forward.combined[t][i] *
                        outputGradients[t][j];

                    dCombined[t][i] +=
                        this.outputWeights[i][j] *
                        outputGradients[t][j];
                }
            }
        }

        const headGradients = [];
        const inputGradients = Array.from(
            { length: sequenceLength },
            () => Array(this.embeddingSize).fill(0)
        );

        // Send each head its part of the concatenated gradient.
        for (let h = 0; h < this.numberOfHeads; h++) {
            const headOutputGradients = dCombined.map(row =>
                row.slice(
                    h * this.headSize,
                    (h + 1) * this.headSize
                )
            );

            const gradients = this.heads[h].backward(
                embeddings,
                headOutputGradients
            );

            headGradients.push(gradients);

            // Each head receives gradients from the same input.
            for (let t = 0; t < sequenceLength; t++) {
                for (let i = 0; i < this.embeddingSize; i++) {
                    inputGradients[t][i] +=
                        gradients.inputGradients[t][i];
                }
            }
        }

        return {
            inputGradients,
            dOutputWeights,
            headGradients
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

        // Update the output projection.
        for (let i = 0; i < this.outputWeights.length; i++) {
            for (let j = 0; j < this.embeddingSize; j++) {
                this.outputWeights[i][j] -=
                    learningRate * gradients.dOutputWeights[i][j];
            }
        }

        // Update each independent attention head.
        for (let h = 0; h < this.numberOfHeads; h++) {
            const head = this.heads[h];
            const headGrad = gradients.headGradients[h];

            for (let i = 0; i < this.embeddingSize; i++) {
                for (let j = 0; j < this.headSize; j++) {
                    head.Wq[i][j] -=
                        learningRate * headGrad.dWq[i][j];

                    head.Wk[i][j] -=
                        learningRate * headGrad.dWk[i][j];

                    head.Wv[i][j] -=
                        learningRate * headGrad.dWv[i][j];
                }
            }
        }

        return gradients;
    }
}
