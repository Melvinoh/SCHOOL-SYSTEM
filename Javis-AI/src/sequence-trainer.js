export class SequenceTrainer {
    constructor(engine) {
        if (!engine) {
            throw new Error("A language engine is required");
        }

        this.engine = engine;
    }

    validateText(text, name) {
        if (typeof text !== "string") {
            throw new TypeError(`${name} must be a string`);
        }

        const tokenIds = this.engine.tokenizer.encode(text);

        if (tokenIds.length < 2) {
            throw new Error(
                `${name} must contain at least two tokens`
            );
        }

        return tokenIds;
    }

    evaluate(text) {
        if (!this.engine.ready) {
            throw new Error("Train or load the tokenizer first");
        }

        const tokenIds = this.validateText(
            text,
            "Evaluation text"
        );

        let totalLoss = 0;
        let examples = 0;

        for (let i = 1; i < tokenIds.length; i++) {
            const start = Math.max(
                0,
                i - this.engine.maxLength
            );

            const contextIds = tokenIds.slice(start, i);
            const targetId = tokenIds[i];

            const embeddings = this.engine.embeddings.encode(
                contextIds
            );

            const positioned =
                this.engine.positionEncoding.encode(embeddings);

            const transformed =
                this.engine.transformer.forward(positioned).output;

            const predictions =
                this.engine.languageHead.forward(transformed);

            const lastPrediction =
                predictions[predictions.length - 1];

            const targetProbability =
                lastPrediction.probabilities[targetId];

            if (
                !Number.isFinite(targetProbability) ||
                targetProbability < 0
            ) {
                throw new Error("Invalid validation probability");
            }

            totalLoss += -Math.log(
                Math.max(targetProbability, 1e-12)
            );

            examples++;
        }

        if (examples === 0) {
            throw new Error("No evaluation examples were produced");
        }

        return {
            loss: totalLoss / examples,
            examples
        };
    }

    train(text, options = {}) {
        if (!this.engine.ready) {
            throw new Error(
                "Train the language engine tokenizer first"
            );
        }

        const tokenIds = this.validateText(
            text,
            "Training text"
        );

        const epochs = options.epochs ?? 10;
        const learningRate = options.learningRate ?? 0.01;
        const validationText = options.validationText ?? null;

        if (!Number.isInteger(epochs) || epochs < 1) {
            throw new Error("Epochs must be a positive integer");
        }

        if (
            !Number.isFinite(learningRate) ||
            learningRate <= 0
        ) {
            throw new Error("Learning rate must be positive");
        }

        if (validationText !== null) {
            this.validateText(
                validationText,
                "Validation text"
            );
        }

        const history = [];
        let totalExamples = 0;

        for (let epoch = 0; epoch < epochs; epoch++) {
            let totalLoss = 0;
            let examples = 0;

            for (let i = 1; i < tokenIds.length; i++) {
                const start = Math.max(
                    0,
                    i - this.engine.maxLength
                );

                const contextIds = tokenIds.slice(start, i);
                const targetId = tokenIds[i];

                const embeddings =
                    this.engine.embeddings.encode(contextIds);

                const positioned =
                    this.engine.positionEncoding.encode(embeddings);

                const transformed =
                    this.engine.transformer.forward(positioned).output;

                const lastIndex = transformed.length - 1;
                const finalRepresentation = transformed[lastIndex];

                const headGradients =
                    this.engine.languageHead.backward(
                        finalRepresentation,
                        targetId,
                        { includeWeightGradients: false }
                    );

                const outputGradients = transformed.map(
                    vector => Array(vector.length).fill(0)
                );

                outputGradients[lastIndex] =
                    headGradients.inputGradient;

                const transformerGradients =
                    this.engine.transformer.train(
                        positioned,
                        outputGradients,
                        learningRate
                    );

                this.engine.languageHead.applyGradients(
                    headGradients,
                    learningRate
                );

                for (let j = 0; j < contextIds.length; j++) {
                    this.engine.embeddings.update(
                        contextIds[j],
                        transformerGradients.inputGradients[j],
                        learningRate
                    );
                }

                totalLoss += headGradients.loss;
                examples++;
            }

            if (examples === 0) {
                throw new Error("No training examples were produced");
            }

            totalExamples += examples;

            const trainingLoss = totalLoss / examples;

            let validationLoss = null;
            let validationExamples = 0;

            if (validationText !== null) {
                const validation = this.evaluate(validationText);

                validationLoss = validation.loss;
                validationExamples = validation.examples;
            }

            history.push({
                epoch: epoch + 1,
                trainingLoss,
                validationLoss,
                averageLoss: trainingLoss,
                examples,
                validationExamples
            });
        }

        return {
            success: true,
            epochs,
            examplesPerEpoch: tokenIds.length - 1,
            totalExamples,
            learningRate,
            trainedComponents: [
                "language_model_head",
                "transformer_layers",
                "multi_head_attention",
                "feed_forward_networks",
                "layer_normalization",
                "token_embeddings"
            ],
            history,
            finalLoss: history[history.length - 1].trainingLoss,
            finalValidationLoss:
                history[history.length - 1].validationLoss
        };
    }
}
