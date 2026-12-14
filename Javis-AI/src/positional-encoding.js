
export class PositionalEncoding {

    constructor(maxLength, embeddingSize) {

        this.maxLength = maxLength;
        this.embeddingSize = embeddingSize;

        // Precalculate positional encodings
        this.encoding = Array.from(
            { length: maxLength },
            (_, position) => {

                const vector = [];

                for (let i = 0; i < embeddingSize; i++) {

                    const dimensionPair = Math.floor(i / 2);

                    const angle =
                        position /
                        Math.pow(
                            10000,
                            (2 * dimensionPair) / embeddingSize
                        );

                    if (i % 2 === 0) {
                        vector.push(Math.sin(angle));
                    } else {
                        vector.push(Math.cos(angle));
                    }
                }

                return vector;
            }
        );
    }

    // Retrieve positional vector
    getPosition(position) {

        if (
            !Number.isInteger(position) ||
            position < 0 ||
            position >= this.maxLength
        ) {
            throw new Error("Position out of range");
        }

        return [...this.encoding[position]];
    }

    // Add position information to token embeddings
    encode(embeddings) {

        if (embeddings.length > this.maxLength) {
            throw new Error("Sequence exceeds maximum length");
        }

        return embeddings.map((vector, position) => {

            if (vector.length !== this.embeddingSize) {
                throw new Error("Embedding dimension mismatch");
            }

            return vector.map(
                (value, dimension) =>
                    value + this.encoding[position][dimension]
            );
        });
    }
}
