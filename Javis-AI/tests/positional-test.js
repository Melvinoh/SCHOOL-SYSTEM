
import { Tokenizer } from "../src/tokenizer.js";

import { Embeddings } from "../src/embeddings.js";

import { PositionalEncoding } from "../src/positional-encoding.js";

// Step 1: Create tokenizer
const tokenizer = new Tokenizer();

tokenizer.train("Hello AI");

// Step 2: Convert text to token IDs
const text = "Hello";

const tokenIds = tokenizer.encode(text);

// Step 3: Create embeddings
const embeddingSize = 4;

const embedding = new Embeddings(
    tokenizer.vocab.length,
    embeddingSize
);

const vectors = embedding.encode(tokenIds);

// Step 4: Create positional encoding
const positional = new PositionalEncoding(
    100,
    embeddingSize
);

// Step 5: Add positional information
const positionedVectors = positional.encode(vectors);

// Display results
console.log("Original text:");
console.log(text);

console.log("\nToken IDs:");
console.log(tokenIds);

console.log("\nOriginal embeddings:");

vectors.forEach(vector => {
    console.log(vector.map(x => x.toFixed(4)));
});

console.log("\nPositional encodings:");

tokenIds.forEach((_, index) => {
    console.log(
        positional.getPosition(index).map(
            x => x.toFixed(4)
        )
    );
});

console.log("\nFinal positioned embeddings:");

positionedVectors.forEach(vector => {
    console.log(vector.map(x => x.toFixed(4)));
});
